# ADR 0234 — Working together is an option, reached in four rows from a reader's link to a team

- **Status:** Accepted (2026-09-17). The direction is the owner's word of that day. The staging, the order, the precedents and the lean on an engine are the session's recommendation under "you recommend and continue" (ADR 0202 §3); the owner overturns any of them by a dated line in this file. Nothing is built. 2026-09-23: T1's reach widened to the whole project by the owner's ruling in ADR 0235 §5 (History). **Superseded in part by ADR 0236 (2026-09-23):** the T1 and T2 rows and their order give way to one shared project on the studio's server with sign-in, members and roles, built now; T0 and `road-0b` stand. **T0 decided and built by ADR 0256 (2026-10-16).**
- **Date:** 2026-09-17
- **Numbering:** 0234, claimed on the `adr-numbers` ledger before this ADR was written (ADR 0185), so no other branch can hold it.
- **Builds on:** ADR 0002 and ADR 0169 (availability is data, at the Format seam), ADR 0003 (one page, no modes), ADR 0004 (labelled values), ADR 0011 (explicit save; corrected by this ADR), ADR 0012 (the `.ktb`), ADR 0019 (durable range comments), ADR 0039 (one word, one thing), ADR 0110 and ADR 0150 (the phone), ADR 0221 rule 9 (research enters the plan through an ADR), ADR 0222 §1, §3, §5, §6.
- **Answers:** the owner's ask of 2026-09-17; open-questions A21 as it stood since 2026-09-04, which leaves the queue and returns rewritten.
- **Evidence:** `reference/working-together-recommendation-2026-09-17.md`, and under it the record check, the code map and six corpus entries, all dated 2026-09-17.

## Context

The owner asked for the studio to be usable by several people on one project, with login as an option, starting with a link: "like frame io where you send a link to someone and they can see the project and work with you live on it."

A Sonnet check of the record found one third of that already planned. The link a reader opens to read and leave notes was researched on 2026-09-03 and sat as roadmap row `road-0b`, waiting on the owner as A21. Live work, a team and login had no ADR, no row and no research, and the record called the studio single-writer in six places.

Six discovery entries and a code map then filled what the corpus lacked. Four findings shape the decision. Frame.io's link never lets its holder change the project, so the owner's sentence holds two asks, and the second is one Frame.io has not built. Live work by link exists on two engines: a server that holds the document, or a session served from the host's own running app that ends when the host leaves; the second is how Final Draft, VS Code Live Share and JetBrains Code With Me work, and it keeps the project on the writer's machine. In every tool that works without an account, the account unlocks one named thing and never the software. And in this codebase only the document body and the project list sit behind a storage port; nothing records who made anything; and two tabs on one project overwrite each other silently today.

## Decision

_The T1 and T2 rows below, and the order that put a live session first and a shared space with login later, are superseded by ADR 0236 on the owner's ruling of 2026-09-23: "i want the full thing, no basic or generic or custom". T0 and `road-0b` stand._

### 1. Working together is an option, never a condition

The studio works whole with no account and no server, as it does today. An account, when it arrives, unlocks the shared space of row T2 and nothing else. Signing in never moves work off the device; moving a project into a shared space is its own act.

### 2. Four rows, each named by what the writer does

| Row | What the writer does | What leaves the machine | Precedent |
|---|---|---|---|
| **T0** | Opens the same project twice and loses nothing: the second tab knows, and a save that would overwrite newer work stops and says so | nothing | the refused save (MediaWiki), the conflict copy (OneNote, Obsidian 1.9.7) |
| **road-0b** | Sends a reader a link; their notes land on the page | a rendered page, never the project | Frame.io Shares, Final Draft's Reviewer; designed in `reference/cloud-handoff-recommendation-2026-09-03.md` |
| **T1** | Opens a live session and sends its link; whoever opens the link works in the whole project in the same studio at the same time; ends it | the project, to the guests' browsers, for the length of the session; the writer's machine keeps the only copy (ADR 0235 §5) | Final Draft's Collaboration; VS Code Live Share and Code With Me; Google Docs' and Excalidraw's link as the permission; Unreal's live layer over the saved project |
| **T2** | Puts a project in a shared space, lets a member in, works while the others are away | the project | Anytype's shared spaces and four roles; Figma's free View seat; Obsidian's shared vault as the warning |

There are two links and nothing else: no accounts, no roles, no approval step, no passphrase. Holding a link is the permission (the owner, 2026-09-17: "there's a link sent for coworking and link for the editor to read and comment, those are different, we don't want to make users now and levels of auth so we can generate two links"). The co-writing link, T1, lets its holder work in the whole project; it lives only while the writer's session is open, the writer sees who is there, and ending the session kills the link. The reader's link, `road-0b`, lets its holder read and leave notes; it carries a named reader, an expiry and a take-back. T2 is where login arrives.

### 3. What holds in every row

1. The writer's Save is the only save; a session saves for nobody (ADR 0011). One continuous page, no mode (ADR 0003).
2. Whether a project type offers a row's capability is data at the seam ADR 0169 built, never a branch in the code (ADR 0002, ADR 0222 §7).
3. A guest is never billed and never counted.
4. Presence is short-lived and lives beside the document, never in it.
5. The reader's link is an object with a named reader, an expiry and a take-back; the co-writing link lives and dies with its session. A typed name is shown as typed (ADR 0004). When a later row lets the writer remove one person, it is said to that person.
6. No team dashboard (the Charter's anti-goals).
7. Every new writer-facing word takes a `vocabulary.test.ts` row before it ships (ADR 0039). "Link" already means the passage-to-source link (ADR 0230), and the trade has no settled word for the guest.
8. The studio runs its own relay and store on Cloudflare, where it already deploys. A hosted sync vendor is not used: three of the five the corpus had named changed hands within thirteen months, and each is dearer at every size measured.

### 4. Each row is grounded, then decided, then built

Each row gets one grounding pass and its own ADR before any code (ADR 0222 §5). This ADR fixes the path and what each grounding must answer.

- **T0:** decided by ADR 0256: a shared Web Lock tells the second tab, and a Save over newer work asks with Cancel, Revert and Save anyway.
- **road-0b:** already grounded, and nothing holds up its build. On 2026-09-17 the owner turned on the Cloudflare paid plan and accepted R2's checkout, and the processor agreement needs no act: Cloudflare's DPA is part of the self-serve terms. One thing is left before it goes live: a privacy policy that names who holds the data, which the session writes with the name the owner gave for the copyright line (A15) unless the owner names a company.
- **T1:** the engine, chosen after one spike of each family against the real canvas. `prosemirror-collab` keeps the studio's document and history and, by its author's word, cannot merge work done apart, which T2 needs; Yjs does both and costs more to fit. The lean is Yjs, so the work is paid for once. The grounding also answers: the canvas's plain-string round trip under a second source of edits; undo, which becomes per person; section reorder, cut and restore, and a take swap, which are moves; the schema's `section+` and `paragraph+` under two people deleting at once; which records beside the text a guest sees (comments, keywords, links to materials), each named as in or out, none dropped by silence; Arabic typing and a phone keyboard mid-word under incoming edits, on a real Android device (HANDOFF constraint 7); the library as an on-demand chunk inside the size budget; the app's first Content-Security-Policy; a guest on a phone against the phone wall; a cap on how many are live at once; whether the relay can be kept unable to read the session.
- **T2:** every store behind a port, which is its first unit and the refactor the 2026-08-23 assessment asked for; a person in the data model; the sign-in method, after a look at real sign-up screens in the Middle East and North Africa; whether the space's server can read the work; roles; what happens to a member's work when they leave; the duties accounts add.

### 5. Order

T1 is the active row from 2026-09-17, on the owner's order that day to build co-writing now. `road-0b` follows it. C2 resumes after both, then T0. T2 follows a sign that teams want it.

### 6. What this moves in the record

- **ADR 0011** said swapping to a server is an adapter change. That holds for the document body and the project list only. Its Decision is rewritten in this commit.
- **NOW §1** says "The work stays on the writer's own machine." It is the owner's text and a session does not edit it. `road-0b` does not touch it; T1 and T2 do. The owner's order of 2026-09-17 to build co-writing is the word T1's build waited on. The sentence itself still waits on the owner's wording; A21 holds the proposal: "The work stays on the writer's own machine unless the writer chooses to share it."
- **ADR 0009, ADR 0019, `FR-U205`, the Help line "this is a single-writer studio", and the stated limits of ADR 0193 and ADR 0224** stay true until a row ships. The ADR of the row that changes one rewrites it in the same commit.
- **M15's review states** need a second person in the studio. `road-0b` is the first row that brings one.

### 7. Out, said once

Live writing on `road-0b`'s page. Browser-to-browser with no server: a link opened later needs one place always reachable. Who wrote what, and tracked suggestions: they need the document's rules relaxed for everyone, so they are a later row of their own, never a rider on T1. Chat, voice and video in a session. Locking by section in place of live merge stays open for T2's grounding, where a member working alone for a day is the common case.

## Consequences

- The roadmap gains T0, T1 and T2 as `planned`; `road-0b` moves from `waiting` to `planned` and up to follow C2. NOW §3 names what follows C2.
- A21 as it stood moves to the open-questions archive, answered by the owner's ask. A new A21 holds three calls: the wording of NOW §1, the $5 a month with the legal pages, and the order.
- Six entries join the research corpus. The record check and the code map join `reference/`, each whole, with the session's dated notes beneath.

## Stated limits

Nothing here is built or spiked; every claim about fit is from documents, and T1's grounding exists to test them. Running costs are from vendors' pages on 2026-09-17 under assumptions stated in `research/running-live-shared-editing.md` §2.1; a pair who write together daily cost 20 to 30 times those. The work is not estimated: the one figure on disk, 8 to 16 weeks for a sync and collaboration layer, predates all of this evidence. Every Adobe help page refused the fetch. How CryptPad keeps its server blind was not read at the source. Whether Yjs today handles a move was not checked. The evidence on sign-in in the region rests on one first-hand page. Two makers, Splice and Ubisoft, shipped live collaboration and cut it; Splice said it could not keep the quality up.

## History

- 2026-10-16 — T0 decided by ADR 0256. §4's T0 line rewritten. Before, it read: "Web Locks and BroadcastChannel as the browsers ship them, Safari first; what the second tab is shown; what a refused save offers."
- 2026-09-23 (later) — superseded in part by ADR 0236: the T1 and T2 rows and their order; the Status and a note at the head of the Decision say so.
- 2026-09-23 — the T1 row and the two-links paragraph rewritten to the owner's ruling recorded in ADR 0235 §5, "it's not only the writing, it's everything". Before, the row read "whoever opens the link writes on the same page at the same time" with "the open document, to the guests' browsers, for the length of the session" leaving the machine, and the paragraph said the link "lets its holder write".
- 2026-09-17, later the same day: the owner turned on the Cloudflare paid plan. §4's `road-0b` line rewritten. Before, it read: "Its build waits on two things only the owner can do: the $5 a month Cloudflare paid plan, and a name on the privacy policy and the processor agreement." Two facts read first-hand the same hour narrowed what is left (`research/holding-someone-elses-unpublished-work.md` §6): the DPA is part of the self-serve agreement, and R2 is its own subscription.
- 2026-09-17, later again: the owner accepted R2's checkout. §4's `road-0b` line rewritten. Before, it read that two things were left before it goes live, "R2's own checkout in the dashboard, which only the owner can accept, and a privacy policy that names who holds the data". The session took the owner's word for both acts and did not read the Cloudflare account.
- 2026-09-17, the owner's two rulings after reading what the reader's link would do. First: co-writing was the ask from the start ("i told you they should be able to work together simoultaneously, the editor is something else, i'm talking about cowriting"), so §5's order is rewritten: T1 first, then `road-0b`. Before, it read: "C2 stays the active row. T0 and `road-0b` rank straight after it: both are small and neither waits on the wording in §6. T1 follows the copywriting rows. T2 follows T1." Second: two links, no users, no levels of auth, so §2's T1 row and the paragraph under the table, and §3 item 5, are rewritten. Before, the paragraph read: "T1's session lives only while the writer is in it, behind a link object of the kind `road-0b` builds (a named person, an expiry, a revoke), with each guest let in by the writer, to read, to comment or to write." The session had started grounding `road-0b` as the first build on a misreading of "build the thing"; nothing of it was committed.
