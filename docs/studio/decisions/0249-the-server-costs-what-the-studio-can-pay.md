# ADR 0249 — The server costs what the studio can pay

- **Status:** Accepted (2026-09-26). Amends ADR 0240 point 4: the limits are re-sized to products of the studio's own size. Amends ADR 0236: typing reaches the server in batches, and the caret is sent only while someone else is there. Amends ADR 0244: a material's file is at most 25 MB and is kept in R2. Amends ADR 0248: points 1, 9 and 11 take this ADR's numbers.
- **Date:** 2026-09-26
- **Numbering:** 0249, claimed on the `adr-numbers` ledger before this ADR was written (ADR 0185).
- **Authority:** the owner, 2026-09-26, on the limits that had just gone live: "we dont have as much resources as google if you havet notced your copying blindly". The rule is now principle 6 for every agent: copy the form, never a giant's resources.
- **Evidence:** the cost pass, `reference/server-cost-sizing-2026-09-26.md`. It measured the real `ProjectRoom` under `wrangler dev` with Cloudflare's own row counters, and used Cloudflare's rates read on 2026-09-26. Its research is `research/sizing-to-the-studios-own-budget.md`.

## Context

- **The limits were a giant's.** G-2 went live with Google Drive's free 15 GB, GitHub's 500 invitations a day after a first month, and Better Auth's default of 100 people a project.
- **The cost figure was wrong.** ADR 0248 put a daily writer at 10 to 30 cents a month. Measured, the code as it stands costs about $2.02 a month for a writer who types an hour a day, and about $20,200 a month at 10,000 such writers.
- **The server staying awake is not the cost.** The project's object already sleeps between messages (the WebSocket Hibernation API).
- **The cost is this:**
  - each keystroke is sent alone and written as about 7 database rows;
  - the caret is sent after every keystroke, even when nobody else can see it;
  - the document's change time is sent every 3 seconds;
  - every message writes a log line;
  - the change log stores every keystroke's steps a second time;
  - each history write stores the project's whole records again.

## Decision

1. **The limits, sized to products of the studio's own size.** They are held in one module, `packages/core/src/sharedProject/limits.ts`, and every sentence that states one is built from it.

   | Limit | Value | Precedent |
   |---|---|---|
   | Storage a person | **1 GB**: writing, versions and files counted together; only what the writer made counts, never the server's own logs | Obsidian Sync Standard "1 GB", counting versions and attachments; Craft Free "1 GB storage" |
   | Largest file a material holds | **25 MB**, kept in R2 | Craft Free "25 MB media upload limit"; tldraw's `ROOM_SIZE_LIMIT_MB = 25` |
   | History | **every version for 30 days, then only the named ones**, which count toward the 1 GB, with each document's latest version, which is the document as it stands | Obsidian Sync Standard "Version history: 1 month"; Craft's 30 days; Docs keeps named versions out of its merge |
   | People a project | **20**, and **20** invitations waiting | Obsidian: "The maximum number of collaborators on a shared vault is 20 users." |
   | Invitations a day | **50 in any 24 hours**, for everyone | GitHub's lower figure; none of the small products publishes one |
   | Projects shared an hour | **20**, counted when someone else is first added | the studio's own cap for the reader's link |

   At a limit the writer reads the words of `reference/patterns/a-limit-on-use.md`: "Your projects are over the 1 GB limit.", "This file is over the 25 MB limit." (Notion's form), "You can share a project with up to 20 people." Help says "Versions are kept for 30 days. Name a version to keep it."

2. **Typing reaches the server in batches.**
   - While nobody else is in the project, the studio sends its typing at most every **10 seconds**, as Hocuspocus and y-partykit store at most every 10 seconds.
   - While someone else is in it, at most every **second**, Liveblocks' ceiling.
   - An act on several pages (Replace, Rename, Put back) and its Undo go at once (C9-8). Held back, its words were carried over what somebody coming back had written on the server meanwhile, and took it away.
   - A person's last day (C9-12) sets no alarm: the server asks its clock when it is asked something, and a project that sleeps through the day sleeps on. Where somebody has some of the pages, each change is made ready for them apart, in the same waking.
   - The server keeps each accepted batch as **one** step row. The step log's cap stays counted in steps.
   - The device's copy still saves a second after each change, so the words are safe on the device first.
   - A tab closed with a batch unsent meets the question a tab with unsent changes already asks.
   - The footer says Saved while a batch only waits its turn. Syncing, with how many wait, shows when a change is late: still not on the server one window after it was due to go. This is Linear's whole condition, "when sending changes take longer than expected".
3. **The caret is sent only while another person is in the project.** It exists for the others.
4. **The document's change time is sent every 60 seconds while typing**, not every 3. Another device's "when it changed" can be up to a minute behind.
5. **The change log keeps who and when for typed steps, not the steps.** Nothing reads them.
6. **History writes the records snapshot only when a record other than the change time changed.** A version is kept two minutes after the last change and at most ten minutes after the first (S-14, Notion's rule), and the time it is due is stored once a version, never once a change.
7. **The server logs failures and exceptions, not every request that went well:** `invocation_logs: false` for `apps/share`, and the same for `apps/web`, whose every request is logged today. G-3's failure lines are custom `console.error` lines and stay.
8. **Each device keeps every project's writing** (ADR 0248 point 1), and fetches only the projects whose change time moved since its copy. A material's files are the phone's own space and are fetched when the material is opened, as Obsidian's selective sync and Anytype's streamed files do.
9. **The cost, with all of the above.**
   - About **$5, $44 and $875 a month** at 100, 1,000 and 10,000 writers who write an hour every day. Today's code would cost $145, $1,960 and $20,200.
   - About 280 daily writers fit inside the $5 plan with no further charge; today 29 do.
   - A signed-in writer who never writes costs almost nothing, and two devices cost the same as one.
   - An hour written together costs about six times an hour alone: about 55 cents a month for a writer who works with someone every day.
10. **Checked after a real day.** The Cloudflare dashboard's rows written and log events for `katib-share` are read after a day and after a week of use, and the figures here are corrected to them.

## Units

| Unit | What | When |
|---|---|---|
| COST-1 | Points 2 to 7: batches, the caret, the change time, the change log, the records snapshot, the log settings, with the protocol's version raised if the wire changes (ADR 0240 §1: the server deploys first) | landed 2026-09-27 |
| COST-2 | Point 1: the limits' values and words, the terms, privacy and help pages, the pattern record, and `bytesHeld` counting only the writer's own | landed 2026-09-27 |
| MB-3 | A material's files in R2, at most 25 MB each, fetched when opened (point 8) | landed 2026-09-27 |
| ACCT-6 | Every project's writing on every device, fetching only what changed (point 8) | landed 2026-09-27 |

## Consequences

- ADR 0236, 0240, 0244 and 0248 carry a Status line pointing here. ADR 0248's point 9 and point 11 take this ADR's numbers.
- `research/running-live-shared-editing.md`'s "near $0" and S-1's awake-time cost model are superseded by the measured model.
- The privacy page's line that a shared project's history stays until the project is deleted is untrue since G-2, and is rewritten in COST-2.
