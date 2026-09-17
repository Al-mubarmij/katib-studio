# Working together: the recommendation

_Written 2026-09-17, the day the owner asked for it. It is a recommendation and the evidence
for ADR 0234, which holds the decision. The owner overturns any part by a line in that ADR._

_Later the same day the owner turned on the Cloudflare paid plan. §10's second call is answered in part; A21 and ADR 0234 §4 hold what is left._

**Provenance:** Fable 5.1 · main session · 2026-09-17. Seven Sonnet 5 subagents gathered the
evidence; each named its own model on its first line, and their files are kept whole.

## 1. What was asked

The owner, 2026-09-17: _"i need you to plan for the studio to be used by multiple users, like a
team working on the same project, this should be an option in case someone wants to login, or
for now if we can start like frame io where you send a link to someone and they can see the
project and work with you live on it."_

That is three asks. A team on one project. Login as an option, never a condition. A link as the
first step.

## 2. What the record already held

The full check is [`multi-user-record-check-2026-09-17.md`](multi-user-record-check-2026-09-17.md).
In short:

- The link was researched on 2026-09-03 and recommended in
  [`cloud-handoff-recommendation-2026-09-03.md`](cloud-handoff-recommendation-2026-09-03.md):
  a reader opens a page, reads, and leaves notes that come back onto the writer's page. It is
  roadmap row `road-0b` and waited on the owner as A21.
- Live work, a team and login had no ADR, no row and no research. The record said the opposite
  in several places (section 8 lists them).

## 3. What the discovery pass found

Six new corpus entries, each written to disk as it ran. What bears on the plan:

**[`a-link-that-lets-a-guest-work.md`](../research/a-link-that-lets-a-guest-work.md).**
Frame.io's link lets a person view, comment and download. It never lets them change the
project. So "like Frame.io" is `road-0b` as already designed, and "work with you live" is
something Frame.io has not built. A guest with no account editing live work by link is real
elsewhere, on one of two engines. In the first the maker's server holds the document and the
owner need not be there (Google Docs, Canva). In the second the guest connects to the host's own
running app and the session ends when the host leaves (VS Code Live Share). Guests with no
account are never billed. No product found joins a per-recipient link (named, expiring,
revocable) to live writing. Figma's link cannot be revoked at all. There is no shared word for
the guest: Reviewer, Visitor and Guest each mean different things in different products.

**[`several-people-on-one-piece-of-writing.md`](../research/several-people-on-one-piece-of-writing.md).**
Eight ways exist, from live merge to checkout to fork and merge. The one from the script trade
is Final Draft's Collaboration: the host opens a session, approves each person who joins, all
write at once, and the maker states it "does not store your content on a third-party server".
At the end everyone can save a copy. Suggesting and editing are one editor with a switch
(Overleaf, Final Draft), never two products. Presence (who is here, where their cursor is) is a
separate short-lived channel, never part of the saved document. Removing a person is a named,
notified act everywhere it was checked. Standard Notes refuses live collaboration on encryption
grounds and says so.

**[`a-team-inside-one-studio-project.md`](../research/a-team-inside-one-studio-project.md).**
Studio tools answer in seven ways. Two tools let a guest edit live while the project never
leaves the host's machine: VS Code Live Share and JetBrains Code With Me. Unreal Engine runs a
live session as a layer over its saved project and says the layer "is not a replacement" for
it. DaVinci Resolve shows who is working where and asks a person to accept incoming changes.
Three vendors cap or recommend how many people are live at once at 2, 5 and 4. Two makers cut
the feature after shipping it: Splice said it could not keep the quality up, and Ubisoft
archived Mixer. Live Share itself is in maintenance mode.

**[`optional-accounts-and-teams.md`](../research/optional-accounts-and-teams.md).** In every
tool that works without an account, the account unlocks one named thing (a sync server, a
shared space) and never the software. Signing in and uploading the work already on the device
are two separate acts everywhere it was checked. Sign-in costs nothing at this size (Clerk,
Supabase Auth, Firebase and WorkOS are free to 50,000 users or more), and one library, Better
Auth, runs inside a Cloudflare Worker with D1. The evidence on how people in the Middle East
and North Africa prefer to sign in is thin, and the one first-hand source (noon) is email
first. Accounts add duties the corpus did not hold: NIST's password rules, the age of consent
for children, and where the identity vendor keeps its data.

**[`live-shared-editing-in-a-browser-editor.md`](../research/live-shared-editing-in-a-browser-editor.md).**
Two families. ProseMirror's own `prosemirror-collab` needs a central authority and everyone
connected; its author calls it "useless (as is OT)" for offline or branching work. Yjs with
`y-prosemirror` is a CRDT built for offline and merging, and Tiptap and Liveblocks sell it in
production. A document can stay plain JSON at rest and become a Yjs document only for a
session; the conversion exists both ways and loses the edit history. Showing who wrote what,
or tracked suggestions, needs the document's own rules relaxed. Undo becomes per person and
replaces ProseMirror's history plugin. No first-party source anywhere covers Arabic typing, or
a phone keyboard mid-word, while another person's edits arrive. One practitioner's claim, not
re-checked: no CRDT handles moving content from one place to another.

**[`running-live-shared-editing.md`](../research/running-live-shared-editing.md).** On
Cloudflare the meeting point is a Durable Object. It bills by the time it is awake, and an idle
WebSocket can hibernate and stop the clock. Twenty incoming messages bill as one request.
Three of the five sync vendors the corpus had named changed hands within thirteen months, and
each time the open-source core survived while the hosted plan did not. Two machines can connect
with no server of the studio's own, but a link someone opens later needs one place that is
always reachable. Two products ship live editing the server cannot read: CryptPad and Proton
Docs. Figma's own account of what broke at scale: a crash lost up to 60 seconds of work until
it wrote changes as they came.

## 4. Where the code stands

The full map is
[`where-the-studio-stands-for-sharing-2026-09-17.md`](where-the-studio-stands-for-sharing-2026-09-17.md).
What the plan turns on:

- A project is kept in 17 storage modules. Only the document body and the project list sit
  behind a port (`packages/core/src/persistence.ts`). Versions, takes, cuts, trash and saved
  lines are written straight to the browser's localStorage with a synchronous read-back check.
  ADR 0011's "swapping to a server later is an adapter change" holds for two of them.
- Nothing in the data model says who made anything. There are times and no people.
- The same project open in two tabs overwrites silently. There is no BroadcastChannel, no
  lock, and no check of `updatedAt` before a save.
- The page the writer sees is a ProseMirror view over plain-string section bodies, converted
  at the boundary (`canvas/sync.ts`, `patch.ts`) with an echo guard. ⌘Z belongs to the app's
  own command registry.
- The app has no Content-Security-Policy. The phone wall (ADR 0150) would stop a guest who
  opens the app on a phone. The size budget keeps the entry chunk at 195 kB gzipped.
- The Help text tells the writer: "There are no replies and no collaboration — this is a
  single-writer studio."

## 5. The path: four rows, each named by what the writer does

### T0. Open the same project twice and lose nothing

Today two tabs on one machine overwrite each other with no warning. This is two writers at
their smallest, it is a defect now, and every later row stands on it. The second tab learns the
project is already open, and a save that would overwrite newer work stops and says so.

- **Leaves the machine:** nothing. **Needs:** no server, no ruling.
- **Precedent:** the conflict copy (OneNote, Obsidian 1.9.7) and the refused save (MediaWiki's
  edit conflict). Its grounding reads the platform first: Web Locks and BroadcastChannel in
  Safari.

### road-0b. Send a reader a link; their notes land on your page

Unchanged from the 2026-09-03 recommendation. This is what Frame.io's link does. One link per
named reader, an expiry printed on the reader's own page, revoke at once, download as its own
permission, the reader never billed, a typed name labelled as typed.

- **Leaves the machine:** a rendered page. Never the project.
- **Needs:** a Worker, a private R2 bucket, D1. Cloudflare's $5 a month paid plan. A privacy
  policy, a processor agreement with Cloudflare, and a breach runbook built to 72 hours.
- **Gives the later rows:** the link as a first-class object, the Worker, and the duties done
  once.

### T1. Open a live session; let a guest in; write together; end it

The writer opens a session on the open document and sends a link. Each person who opens it
types a name and waits; the writer lets them in, to read, to comment, or to write. All of them
type on the same page and see each other's cursors. The writer's Save is still the only save.
When the writer ends the session, or closes the tab, it is over for everyone.

- **Precedent:** Final Draft's Collaboration, in the script trade itself. VS Code Live Share
  and Code With Me for the link, the approval, read-only by default, and the project staying
  on the host's machine. Unreal's live layer over the saved project.
- **Leaves the machine:** the open document, for the length of the session, to the guests'
  browsers, through a relay that keeps nothing when the session ends. CryptPad and Proton Docs
  show the relay can be kept unable to read it; whether that holds for this editor is for the
  grounding to prove.
- **Needs:** one Durable Object per session as the relay, and the link object from `road-0b`.
  No account. No change to how projects are stored: the document stays as it is at rest and
  becomes a shared document only while the session runs.
- **Does not do:** a guest working while the writer is away. Who wrote what. Tracked
  suggestions. More than a handful of people (three vendors stop at 2, 5 and 4).
- **What is hard, said plainly.** The undo stack changes for everyone in a session. The page's
  plain-string round trip has to live with a second source of edits. Section reorder, cut and
  restore, and a take swap are moves, and moves are the weak point of this family. The schema
  demands at least one section and one paragraph, which two people deleting at once can break.
  Arabic typing and a phone keyboard mid-word under incoming edits are documented nowhere, so
  the test on a real Android device (HANDOFF constraint 7) binds here. The library loads only
  when a session starts, or the size gate fails. A guest on a phone meets the phone wall. Two
  makers shipped this and cut it.
- **The engine is T1's grounding to choose** (ADR 0222 §5), after one spike of each against the
  real canvas. `prosemirror-collab` is smaller and keeps the studio's own document and history,
  and its author says it cannot do what T2 needs. Yjs does both, costs more to fit, and is the
  one T2 would reuse. The lean is Yjs, so the work is paid for once.

### T2. Put a project in a shared space; let a member in; work while the others are away

The team. A project's home moves from one browser to a space its members open, so a member can
work when the writer is not there. This is where login arrives, and it unlocks this one thing.
A writer who never signs in keeps the whole studio.

- **Precedent:** Anytype's shared spaces (four roles, keys made on the device, the server a
  "blind courier", offline by default). Obsidian's shared vault as the warning: no roles at
  all. Figma's free View seat for who pays.
- **Leaves the machine:** the project itself. This is the row that needs the owner's sentence
  in NOW §1 to change (section 8).
- **Needs, in order:** every store behind a port (the 17 modules; this is the refactor the
  2026-08-23 assessment asked for, and here it truly is first). A person in the data model:
  who made this version, this take, this note. Accounts. Roles. Moving a project into the space
  as its own act, separate from signing in. Removal as a named, notified act. The duties
  accounts add.
- **Its grounding decides:** whether the space's server can read the work or cannot; the
  sign-in method, after a look at real MENA sign-up screens; which identity service, if any.

## 6. What stays true in every row

- Working together is an option. No account and no server is ever needed to write.
- The writer's Save is the save. A session never saves for anyone (ADR 0011).
- One continuous page. No mode gates a capability (ADR 0003).
- Availability is data per project type, at the seam ADR 0169 built (ADR 0002, ADR 0222 §7).
- A guest is never billed and never counted.
- Presence is short-lived and lives beside the document, never in it.
- A share is an object with a named person, an expiry and a revoke. Never a copied address.
- A typed name is shown as typed (ADR 0004). Removal is said out loud.
- No team dashboard. The Charter's anti-goal stands.
- Every new writer-facing word takes a `vocabulary.test.ts` row first. "Link" already means the
  passage-to-source link in the studio (ADR 0230), and the trade has no settled word for the
  guest.

## 7. What it costs to run

All from the vendors' own pages, 2026-09-17; the arithmetic is in
`running-live-shared-editing.md` §2.1 and §8, with its assumptions stated.

| Row | Monthly running cost |
|---|---|
| T0 | nothing |
| road-0b | the $5 Workers Paid floor, at 1,000 hand-offs a month |
| T1 | inside the same $5 up to about 1,000 writers holding sessions; about $23 more at 10,000 |
| T2 | the same primitive plus storage; sign-in is free at this size; not yet priced as a whole |

The line to watch is the time a session stays awake. A pair who write together for an hour
every day cost 20 to 30 times the table's assumption. Hosted sync vendors cost more (Liveblocks
about $594 a month at 10,000 writers on the same assumption), and three of five changed hands
in a year. The studio runs its own on Cloudflare, where it already is.

The cost in work is the larger one and is not estimated here. The only figure on disk is the
2026-08-23 survey's 8 to 16 weeks for a sync and collaboration layer, written before any of
this evidence. Each row's grounding sizes its own build.

## 8. What it moves in the written record

- **NOW §1, the owner's own text:** "The work stays on the writer's own machine." `road-0b`
  does not touch it. T1 puts the open document in a guest's browser for a session. T2 moves the
  project's home. Proposed wording, for the owner to accept or correct: **"The work stays on
  the writer's own machine unless the writer chooses to share it."** A session does not edit
  that text; A21 carries the call.
- **ADR 0011:** "swapping to a server later is an adapter change" is true for the document and
  the project list only. Corrected there in this commit.
- **ADR 0009, ADR 0019, `FR-U205`, the Help line "this is a single-writer studio", and the
  limits in ADR 0193 and ADR 0224** each say single-writer in their own words. They are true
  until a row ships. The ADR of the row that changes one rewrites it in the same commit.
- **M15's review states** need a second person in the studio. `road-0b` is the first time one
  arrives. M15 stays where it is; its row now has a row to wait on.

## 9. Order

C2 stays the active row. T0 and `road-0b` rank straight after it: both are small, neither
waits on the wording, and the 2026-09-03 recommendation placed the link "after the first
copywriting type", which has shipped. `road-0b`'s build also waits on two things only the owner
can do: turn on the paid Cloudflare plan, and put a name to the privacy policy. T1 follows the
copywriting rows. T2 follows T1 and a sign that teams want it, which the first live sessions
will show.

## 10. The owner's calls

1. The wording of NOW §1 (section 8). Needed before T1's build.
2. The $5 a month and the legal pages. Needed before `road-0b`'s build.
3. The order in section 9, if it should be otherwise.

## 11. Considered and set aside

- **Live writing on `road-0b`'s page.** It stays read and comment. The review trade, Frame.io
  included, stops there on purpose, and a rendered page needs no engine.
- **Straight to the shared space, skipping T1.** It would make the first step depend on
  accounts, the store refactor, a person in the data model and the owner's ruling, all at once.
- **No server at all (browser to browser).** It works for two people who are both there. A
  link opened later needs one place always reachable, a share of connections still fall back to
  a relay, and Firefox and Safari were reported uneven.
- **A hosted sync vendor.** Dearer at every size measured, and the niche is consolidating.
- **Locking by section in place of live merge.** The translation tools lock by segment and
  InCopy by story, and the studio's sections would suit it. It is not "work with you live on
  it". It stays on the table for T2, where a member working alone for a day is the common case.
- **Who wrote what, and suggestions.** Real and wanted by reviewers. It needs the document's
  rules relaxed for everyone, so it is its own later row and never a rider on T1.
- **Chat, voice and video in a session.** Final Draft ships chat. Out until a session exists to
  miss it in.

## 12. What this evidence does not hold

Every Adobe help page refused the fetch, so Premiere, InDesign and InCopy rest on trade
sources. The Pro Tools sources date from 2016. How CryptPad keeps its server blind was not read
at the source. Whether Yjs today handles a move was not checked. MENA sign-in rests on one
first-hand page. The closing note of `optional-accounts-and-teams.md` says the studio already
has a role model; it does not, and the code map is the authority on that.
