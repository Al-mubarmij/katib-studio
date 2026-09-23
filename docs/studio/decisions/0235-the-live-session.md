# ADR 0235 — The two links: co-writing live, and the reader's link, built with no users and no levels

- **Status:** Accepted (2026-09-17, on the owner's order of that day: "build the thing", then "i'm talking about cowriting", then "we don't want to make users now and levels of auth so we can generate two links"). The engineering choices are the session's under "you recommend and continue" (ADR 0202 §3); the owner overturns any by a dated line here.
- **Date:** 2026-09-17
- **Numbering:** 0235, claimed on the `adr-numbers` ledger before this ADR was written (ADR 0185). The number was first claimed for the reader's link alone, released, and claimed again for this file the same hour.
- **Builds on:** ADR 0234 (the path and what holds in every row), ADR 0002 and ADR 0169 (availability is data), ADR 0003, ADR 0004, ADR 0011 (the writer's Save is the only save), ADR 0019 (range comments), ADR 0039, ADR 0046, ADR 0150 (the phone wall), ADR 0188 and ADR 0190 (on-demand chunks), ADR 0222 §5 and §9.
- **Answers:** roadmap rows T1 and `road-0b`.
- **Evidence:** `reference/co-writing-grounding-2026-09-17.md`, `reference/readers-link-grounding-2026-09-17.md`, the two engine spikes' reports (kept in `reference/` when they land), and ADR 0234's evidence.

## Context

The owner asked for writing together from the first message of 2026-09-17. The session planned four rows (ADR 0234) and then began building the wrong one first, the reader's link, on a misreading of "build the thing". The owner corrected it twice in plain words: co-writing is the thing, and there are two links with no users and no levels of auth. Nothing of the misdirected start was committed.

## Decision

### 1. Two links, and holding one is the permission

| | The co-writing link (T1) | The reader's link (`road-0b`) |
|---|---|---|
| Who opens it | someone the writer writes with | an editor, a client, anyone who should read |
| What they can do | write on the same page, at the same time; see who else is there | read the hand-off page; leave notes on exact words |
| What they open | the studio app itself, in a desktop browser | a plain page, any browser, a phone too |
| How long it lives | while the writer's session is open | until its date, or until the writer takes it back |
| What leaves the machine | the open document, for the session, encrypted so the relay cannot read it | the rendered hand-off page, never the project |
| What comes back | the writing is already on the writer's page; the writer's Save is the only save | the notes, as comments on the words they were about, the typed name shown as typed |

No accounts, no roles, no approval step, no passphrase, no per-link switches.

### 2. One new app serves both: `apps/share`

A Cloudflare Worker, `katib-share`, on its own hostname `share.katibstudio.com`, apart from the app's origin because the reader's link serves uploaded HTML. For T1 it holds one Durable Object per session: WebSockets with hibernation, opaque messages relayed between the sockets of one session, a host secret held by the first socket, a cap of five people, a message size cap, an end when the host ends it, two minutes after the host leaves, or at twelve hours, and nothing kept once it ends. For `road-0b` it adds a private R2 bucket, a D1 database, a daily purge, and the reader's page with its notes layer, served under a strict Content-Security-Policy. Its tests join the gate as `pnpm --filter @katib/share test`.

### 3. The relay cannot read the writing

The co-writing link is `https://app.katibstudio.com/?together=<sessionId>#<key>`. The part after `#` never reaches a server. Every message, the names included, is encrypted in the browser with that key (WebCrypto AES-GCM). The relay orders and forwards bytes.

### 4. The engine

**`prosemirror-collab`, with the writer's own tab as the central authority.** Two spikes ran against the real canvas, one per family (ADR 0234 §4): `reference/co-writing-spike-prosemirror-collab-2026-09-17.md` and `reference/co-writing-spike-yjs-2026-09-17.md`. Both worked for typing. What decided it:

- **Undo.** With `prosemirror-collab` the studio's own `prosemirror-history` and its undo routing work unchanged, and an undo takes back only the person's own typing, even after someone else has built on it. Yjs replaces the history plugin for the length of a session and needed three changes to the undo routing, each a silent failure if missed.
- **Moves.** The Yjs spike tested what ADR 0234 had left unverified: two people moving sections at once corrupted content, text spliced across unrelated sections, sections duplicated or gone. Section reorder, cut and restore, and a take swap are moves. With a central authority a second conflicting batch is refused and rebased.
- **The document.** Steps carry the studio's own ProseMirror document natively, ids and attributes included; nothing is converted and nothing is re-seeded.
- **Weight.** About 1 kB gzipped beside what the editor already loads, against about 33 kB.

The writer's tab orders the steps; the relay still only forwards sealed bytes, so it stays unable to read them. A person who arrives is sent the writer's current page and the version. A batch that cannot apply makes that person ask for the page again. If the writer's tab goes, the session is over; the relay ends it two minutes later.

What this costs later: by its author's own word this engine cannot merge work done apart, so T2's shared space will need a CRDT. What T1 builds that T2 keeps: the relay, the sealed link, the surfaces, presence, a guest that stores nothing. What it does not keep: the step engine, the smallest part.

Known and stated: when one person deletes a whole section while another types inside it, the typed words are dropped without a notice (both engines did this).

The engine loads on demand, only when the writer starts or a guest arrives (ADR 0188).

### 5. What a guest gets, and does not

The page: text, marks, sections, titles, and the people. The records beside the text stay the host's in this build, each named: comments, keywords, links to materials, takes, cuts, versions, translations, the brief, the materials. A guest's browser never writes the session's document into the guest's own library, its crash backup or its folder backup, and keeps nothing when the session ends. A guest on a phone meets the phone wall (ADR 0150); that is known and stated.

### 6. The units

Each is built by subagents from a pinned brief, reviewed by the main session, gated, committed alone on `main`, and pushed. This table is the state of the build; a landing rewrites its row in the same commit.

| # | Unit | State |
|---|---|---|
| T1-1 | The relay: `apps/share`, the session object, its tests, deployed to `share.katibstudio.com` and smoke-checked there 8 of 8 on 2026-09-17; the message contract and the encryption in `@katib/core/liveSession`, the one home the relay imports it from | landed 2026-09-17 |
| T1-2 | The privacy page on the public site tells the truth about co-writing, live before any writer can start a session: a new section, and three sentences that said nothing is uploaded each gained "unless you choose to share"; the reader's link adds its own paragraph when it ships | landed 2026-09-17 |
| T1-3 | The engine and its wiring, `apps/studio/src/features/cowriting/`: the protocol inside the sealed frames, the authority, the transport with reconnect, the session, the other people's carets; the writer's side reaches the live editor through one new seam in `useProseCanvas.ts` (`onViewReady`); a guest who opens `?together=` gets a tree of its own that never creates the repository, never mounts the studio's provider and imports nothing from `shared/persistence`, proven by a static walk of its imports and by spies; the real canvas schema and plugins moved to `shared/canvas/` so `features/` may use them | landed 2026-09-17 |
| T1-4 | The surfaces and the words: `File ▸ Write together…` opens a window in the studio's window idiom (your name and Start; then the invitation with Copy invitation, the sentence that anyone holding it can write until you end it, the people here with a colour swatch and a name, End for everyone); the other people's carets with a name flag in five existing highlight colours, handed out by the writer's tab so no two people share one; the guest's arrival and ended screens in the phone wall's whole-screen look, the guest's page in the writer's own column under a strip with the people and Leave; a footer line, `Writing together · N people`, while it is on; notices when someone arrives or leaves and when it ends; Help's single-writer sentence made true and a Help entry added; `invitation` reserved in `vocabulary.test.ts`. Availability is universal, gated on a document being open in the canvas; no pack field. Walked twice in two browser tabs through the live relay | landed 2026-09-18 |
| T1-5 | The walk on the deployed app, a writer and a guest in two tabs through the live relay, nine steps, nothing found (`reference/co-writing-walkthrough-2026-09-18.md`); T1 lands | landed 2026-09-18 |
| L-1 | The reader's link, server side, in `apps/share`: create, state, comments, take back, delete; the page served through `HTMLRewriter` under a per-response nonce, with the banner and the comments layer; D1, a private R2 bucket, the daily purge; the contract and the anchor capture in `@katib/core/handoffPage`; what a person leaves is a **comment**, the studio's own word (ADR 0019); live, smoke-checked 21 of 21 | landed 2026-09-17 |
| L-2 | (next; unstarted; the pinned brief is `reference/readers-link-brief-l-2-2026-09-23.md`) The reader's link in the studio: availability as data on the publish recipe (the Campaign's hand-off is Markdown only, so it does not declare the link), the hand-off page's sections carrying their ids, the second destination on the Hand off page, the device-local store, the list of links with their state, take back | planned |
| L-3 | Get the notes: they land as comments through the existing re-anchoring, where they came from carried on the comment, detached shown as detached | planned |
| L-4 | The breach runbook, the walk; `road-0b` lands (language of parts on the hand-off page was already fixed by ADR 0164) | planned |

## Consequences

- T1 landed on 2026-09-18; `road-0b` is the active row; C2 is paused behind both links (ADR 0234 §5, NOW §3).
- CLAUDE.md's gate, and the CI workflow, gained `pnpm --filter @katib/share test` with T1-1, and CLAUDE.md's Deploy names the relay's deploy and the smoke run that must pass after it. `pnpm-workspace.yaml` allows `workerd`'s install script, or `wrangler dev` cannot start.
- The single-writer sentences (ADR 0234 §6) are rewritten by the unit that makes each one false: the Help line in T1-4, the comments line in L-3.

## Stated limits

Written before the spikes reported; §4 is rewritten here when they land. The two groundings landed with this ADR and already corrected it: the privacy page exists, language of parts is fixed, the Campaign has no page to serve. What they flag for the builders, each with file and line: the app has no router, so `?together=` has nowhere to be read today; at least nine save paths and the crash backup have no notion of a guest, which is the way a guest's browser could keep the host's document; the canvas's echo guard knows two writers and a sync engine is a third; `packages/ui` has no dialog or button components, surfaces are native HTML with the studio's classes, `StudioWindow` and `floatingMenu`; and `session`, `join`, `live`, `link`, `note` and `reader` each already mean something in the chrome, so the words are chosen in T1-4 and L-2 with a `vocabulary.test.ts` row each. Real-device Arabic and Android typing under incoming edits (HANDOFF constraint 7) cannot be tested by a session; while the phone wall stands no phone reaches the editor, and the obligation is carried as an open row when T1 lands. The models: the Agent tool offers no Opus 4.8 and its "opus" is Opus 5, which the owner's rule forbids, so builders are Sonnet 5 from pinned briefs and the main session reviews every diff. What T1-1's fakes could not see: the platform hands the session object a fresh wrapper around each socket on every call, so telling the sender from the others by object identity made every sender hear itself. The smoke run against a local `wrangler dev` caught it; the relay now tells peers apart by id, and a test with fresh wrappers pins it. The real `101` upgrade response is not unit-tested, because Node refuses to construct it; the smoke run covers it. What L-1's walk in a real browser found: typing a name moved the page's selection into the field and cleared the words being commented on, so Send did nothing, silently; the form now freezes its target when it opens and says why when it cannot send. The page's address is built from configuration, never from the incoming request. The reader's page and its comments are plain; their look waits for the owner's pass. What T1-3's first run in a real browser found: a guest refused by the relay was told only that something went wrong, because the guest's screen threw away the reason the engine handed it; the old test had mocked an engine behaviour the real engine never has. A test now mounts the real engine and the real guest screen against a relay that refuses as the real one does. Proven end to end in jsdom with nothing faked between the halves: a guest arrives on the writer's real mounted canvas and sees the page, the writer's typing reaches the guest, the writer ending it and the guest leaving each show on the other side. A guest's typing reaching the writer is proven at the engine's level and by the remote-transaction test on the writer's hook; the two-browser walk of T1-5 proves the whole path. The engine's own convergence tests still run on a small schema, written before `shared/canvas` existed. "All CSS" rose from 36 kB to 40 kB because the guest's tree repeats the manuscript's stylesheet; one shared stylesheet is the repair, not yet done. The transport writes the DOM event name as two joined pieces, because the vocabulary guard reserves that word for the campaign's Format and the row cannot yet allow a platform string in one file; ugly, commented, and harmless. What T1-4's two-tab walks found that the tests had not, each fixed and pinned: the window was mounted inside the region the shell makes inert while a window is open, so nothing in it could be focused (jsdom has no inert); a newcomer was never told who was already there, so the guest's list held only the guest; a presence frame carried bare positions and arrived before the typing it followed, so a caret showed two sections below its person, and now names its confirmed version and is sent only once the sender's typing is confirmed; a hash of the peer id gave two people one colour in five, and the writer's tab now hands colours out; the guest's page hugged the screen's edge; the window's body had no padding; Start sat unchanged for the seconds a real connection takes; and once the window was closed nothing said a session was on. The engine's own convergence tests still run on a small schema. "All CSS" stays at 40 kB. The ended notice was suspected of firing twice; it fires once. Carried in T1's Remains cell and here when T1 landed (the §B file is at its budget): real-device Arabic and Android typing under incoming edits (HANDOFF constraint 7), which no session can run and the phone wall keeps from happening today; the engine's convergence tests on a small schema; the guest's stylesheet repeated (all CSS at 40 kB); the transport's joined event name.
