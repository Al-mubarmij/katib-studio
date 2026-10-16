# Sizing every costly number to the studio's own budget

**Provenance:** Claude Opus 5.5 · subagent · 2026-09-26

For ADR 0240 point 4, ADR 0244 (MB-3) and ADR 0248. The owner, 2026-09-26: "we dont have as much resources as google if you havet notced your copying blindly". This file builds the running cost from the code as it is on `main` at `d271b169`, measures what the code could not say, and sizes each number again from products of the studio's own size.

Nothing here changes code. The probe that measured the storage writes is a scratch Worker, kept beside this file (`probe-src.ts`), never shipped.

---

## 1. The cost model

### 1.1 The rates used, and where they were read

Every rate was read on Cloudflare's own pages on 2026-09-26 (the research file `research/running-live-shared-editing.md` is from 2026-09-17, under a month old, and agrees with every line below; the pages were fetched again because this pass turns on two lines that file does not have).

| Line | Included in Workers Paid ($5 a month) | Past that | Page, its "last updated" |
|---|---|---|---|
| Durable Object requests (HTTP, each alarm, each incoming WebSocket message at 20:1) | 1 million a month | $0.15 a million | durable-objects/platform/pricing, Aug 25 2026 |
| Durable Object duration | 400,000 GB-s a month | $12.50 a million GB-s | same |
| Durable Object SQLite rows read | 25 billion a month | $0.001 a million | same |
| **Durable Object SQLite rows written** | **50 million a month** | **$1.00 a million** | same |
| Durable Object SQLite stored | 5 GB-month | $0.20 a GB-month | same |
| D1 rows read / written / stored | 25 billion / 50 million / 5 GB | $0.001 / $1.00 a million; $0.75 a GB-month | d1/platform/pricing, Apr 21 2026 |
| R2 stored (Standard) | 10 GB-month | $0.015 a GB-month | r2/pricing, Aug 7 2026 |
| R2 Class A (writes, lists) / Class B (reads, heads) | 1 million / 10 million a month | $4.50 / $0.36 a million; deletes free; egress free | same |
| Worker requests / CPU | 10 million / 30 million CPU ms | $0.30 a million / $0.02 a million CPU ms | workers/platform/pricing, Aug 28 2026 |
| **Workers Logs events** | **20 million a month** | **$0.60 a million** | workers/observability/logs/workers-logs, Aug 11 2026 |
| Email Service sends | 3,000 a month | $0.35 a thousand | email-service/platform/pricing, Jun 9 2026 |
| KV (the monitor's one key) | 10 million reads, 1 million writes | $0.50 / $5.00 a million | workers/platform/pricing |

The two sentences this whole file turns on, word for word from the Durable Objects pricing page:

- "Durable Objects that are idle and eligible for hibernation are not billed for duration, even before the runtime has hibernated them."
- "Rows read and rows written included limits and rates match D1 pricing", and D1's page: "Indexes will add an additional written row when writes include the indexed column", "Deletes are counted as rows written" (DO page, footnote 4), "Each `setAlarm()` is billed as a single row written" (footnote 3).

And from the Workers Logs page: "Each Workers invocation returns a single invocation log", with "WebSocket | <WebSocket Event Type>" and "Alarm" in its list of invocation handlers.

Billable usage "is rounded up to the next billable unit" (a million rows, a million requests, a million GB-s) before the rate applies; the tables below round the same way.

### 1.2 What keeps a project's object awake, read in the code

`apps/share/src/index.ts` accepts every socket with `this.ctx.acceptWebSocket(server)`, the Hibernation API. Cloudflare's lifecycle page lists what stops an object hibernating: a `setTimeout`/`setInterval`, an awaited `fetch`, the standard WebSocket API (`accept()`), an event still being handled, an outbound socket. `ProjectRoom` and `ProjectRoomCore` hold none of those between events (no timer anywhere in `projectRoom.ts`; the one `setTimeout` in `apps/share/src` is in `healthRoutes.ts`, inside the health check's own request). So:

- **An open socket with nobody typing costs nothing.** The studio sends no heartbeat (`projectConnection.ts` has none).
- **Each message costs only while its handler runs.** Measured below at well under a millisecond of the server's own work.
- **The one alarm** (`HISTORY_DUE`, set `HISTORY_EVERY_MS` = 10 minutes after the first change since the last history write, `packages/core/src/historyCadence.ts:12`; comment emails share it) wakes the object about six times an hour of writing, to write R2 snapshots and tell D1 the project's time and size (`touch`, `setBytes`). The last person leaving writes the history at once (`onClose`).

This retires the arithmetic under ADR 0248 point 11. S-1's "about 7 to 15 cents a project a month" (`reference/shared-projects-grounding-2026-09-23.md` §7) billed the object's memory for the **whole hour** of writing ("22 hours of the object being genuinely awake"). With the Hibernation API as the code uses it, the hour is billed only for the milliseconds each message takes. Duration is a rounding line. **The cost is the storage write each keystroke makes, which S-1 and ADR 0248 did not count.**

### 1.3 What one keystroke does, measured

The code writes every accepted keystroke to the object's SQLite before it confirms it (`keepSteps`, `projectRoom.ts:709`): the step, the document's new version, a change-log row with who and when, and, once a log is full, the oldest step and change deleted. The studio sends each keystroke on its own (`flushSteps`, `packages/core/src/sharedProject/client.ts`: one batch in flight, and a keystroke every few hundred milliseconds is usually alone in it), then its caret place once the step is confirmed (`flushPresence`; `PRESENCE_EVERY_MS` = 100, `sharedProjectsEngine.ts:158`), and every 3 seconds while typing the document's change time as a records frame (`STAMP_EVERY_MS` = 3000, `sharedProjectsEngine.ts:161`).

**The check.** A scratch Worker (`probe-src.ts`) ran the real `ProjectRoomCore` and `ProjectRoomStore` from `apps/share/src`, with the tests' own harness (`testSupport/projectRoomFakes.ts`, a real `SharedProjectClient`), over a real Durable Object's SQLite in workerd 1.20260916.1 under `wrangler dev` (wrangler 4.133.0). It summed `cursor.rowsWritten` and `cursor.rowsRead`, the platform's own billing counters, over a 10,000-word document (60 KB of ProseMirror JSON, 30 sections), typing one character at a time with a round trip each, the caret sent after each, the change time every 15 keystrokes (3 seconds at 200 ms a keystroke), and the alarm fired whenever it was due.

| Measured (per call) | Rows written | Rows read |
|---|---|---|
| One keystroke, while the document's step log is under 10,000 steps | **5.0** | 9.9 |
| **One keystroke, once the logs are full (10,000 steps; every daily writer's document within two days)** | **7.06** | 11.9 |
| Five keystrokes sent as one frame, logs full (the same code, one round trip for five) | 4.5 a keystroke | 5.5 |
| One caret-place frame | 0 | 0 |
| One change-time frame | 4.28 | 13.3 |
| One history write from the alarm (a changed document and the records to R2) | 8.6 | about 2,750 |
| The last person leaving after typing (history written) | 7 | 3,424 |
| A second device joining to catch up, then leaving, nothing changed | 1 | 18 |
| Creating the project from its seed | 20 | 2 |

What the object then holds: **2.87 MB** of SQLite for that one document (`databaseSize`): the step log 950 KB, the change log's step bodies 973 KB, the checkpoint 72 KB, the rest indexes and pages. The change log's step bodies are never read: `listChangesAfter` returns a body only for records, restores, moves and creations, and the query's own comment says "A body of typed steps it never needs from here" (`projectRoomStore.ts`). R2 received one 60 KB document snapshot and one small records snapshot per history write (10 objects, 332 KB, over 43 simulated minutes).

The server's own work was too small to time inside workerd, whose clock stands still while code runs. The whole 12,000-keystroke run, with the client's ProseMirror work, both directions and every SQLite write, took 1.6 seconds of wall time on the laptop: under 0.05 ms of server work per frame. The model below bills **1 ms per incoming frame** to allow for production storage and larger documents, and 300 ms per history write for its awaited R2 puts and D1 queries. That is an assumption; even at ten times it, duration stays a rounding line.

### 1.4 One writer, typing an hour a day in one project

The assumptions, stated so they can be run again:

- **A daily writer** writes 30 days a month, one hour a day, in one project.
- **The hour** is about 1,000 words with a quarter again in corrections: **7,500 keystrokes**, each one ProseMirror step. That is an assumption; no study was read for it. Every storage line below is linear in it (3,000 keystrokes is 40% of each figure, 15,000 is double).
- **Frames an hour, as the code sends them:** 7,500 steps + 7,500 caret places + about 1,000 change times (every 3 seconds of typing) = **16,000 incoming WebSocket messages**; 6 alarms; 2 socket opens.
- **The document** is 10,000 words, the logs full. **The records snapshot** is taken as 20 KB (the probe's records were tiny; a real project's records carry comments, sections and shared materials' text, so this is an assumption).
- **Storage held** is taken at the writer's tenth project: 10 projects whose logs are full, 10 documents with 100 kept versions older than 30 days each (ADR 0240 point 4), and G-4's copy bucket (planned) doubling R2.

| Part | For one daily writer, a month | What it costs at the margin |
|---|---|---|
| **Durable Object rows written** | 7,500 × 7.06 + 1,000 × 4.28 + 6 × 8.6 + 7 = 57,300 an hour → **1.72 million** | **$1.72** |
| **Workers Logs events** (`head_sampling_rate: 1`, invocation logs on, one per WebSocket event and alarm) | about 16,000 an hour → **0.48 million** | **$0.29** |
| Durable Object requests | (16,000 ÷ 20 + 6 + 2) × 30 = 24,240 | $0.004 |
| Durable Object duration | (16,000 × 1 ms + 6 × 300 ms) × 30 = 534 s × 0.128 GB = 68 GB-s | $0.0009 |
| Durable Object rows read | about 90,000 an hour → 2.7 million | $0.000003 |
| Durable Object SQLite stored | 10 × 2.87 MB = 29 MB, growing about 3 MB for each project written in heavily; never shrinking while the project exists | $0.006 |
| R2 stored | last 30 days: 195 document and 195 records snapshots, about 16 MB; older: 100 versions × 80 KB × 10 documents = 80 MB; doubled by the copy bucket: **about 190 MB**, growing about 8 MB (16 with the copy) for each document ever written | $0.003 |
| R2 Class A | 6.5 history writes an hour × 2 objects × 30 = 390; 780 with the copy | $0.004 |
| D1 rows written | `touch` and `setBytes` at each history write, the session: about 450 (900 with index rows) | $0.0009 |
| Worker requests | socket opens, the list, the session: about 300 | $0.0001 |
| Emails | a sign-in code now and then: about 2 | $0.0007 |
| **One daily writer, at the margin** | | **about $2.02 a month** |

On **two devices**, the cost is the same within 1%. Typing happens on one device at a time, and what the object sends out is free ("There is no charge for outgoing WebSocket messages"). The second device adds a socket open when it opens the project (one request, measured at 0 rows written) and, under ACCT-6, a catch-up join when a project changed (measured at 1 row written). A device whose caret does not move sends nothing.

**A writer who signs in and does nothing** costs close to nothing: no object wakes. What they hold after the move at sign-in (ACCT-3) is each project's seed in SQLite (about the document's size, 60 KB for 10,000 words) and one first snapshot per document in R2. Twenty moved projects are about 3 MB: **$0.0005 a month.** The Account window and the library make a few Worker requests and D1 reads when they open.

### 1.5 The whole bill, as the code stands

The included allowances are taken off once, then the rate applies, rounded up as Cloudflare rounds.

| Line | 100 daily writers | 1,000 | 10,000 |
|---|---|---|---|
| Rows written (1.72 M each; 50 M included) | 172 M → **$122** | 1,720 M → **$1,670** | 17,200 M → **$17,150** |
| Log events (0.48 M each; 20 M included) | 48 M → **$17** | 480 M → **$276** | 4,806 M → **$2,872** |
| DO requests (24,240 each; 1 M included) | $0.30 | $3.60 | $36.30 |
| DO duration (68 GB-s each; 400,000 included) | $0 | $0 | $12.50 |
| DO SQLite stored (29 MB each; 5 GB included) | $0 | $4.80 | $57 |
| R2 stored (190 MB each; 10 GB included) | $0.14 | $2.70 | $28.35 |
| R2 Class A (780 each; 1 M included) | $0 | $0 | $31.50 |
| Email (2 each; 3,000 included) | $0 | $0 | $5.95 |
| D1, Worker requests, KV, the monitor, the daily purge | $0 | $0 | $0 |
| Workers Paid | $5 | $5 | $5 |
| **A month** | **about $145** | **about $1,960** | **about $20,200** |

**What fits inside the $5 plan today: about 29 daily writers.** The rows written run out first (50 million ÷ 1.72 million), then the log events and the requests (about 41 writers each).

ADR 0248 point 11 says "about $100 to $300 a month at 1,000 such writers, and $1,000 to $3,000 at 10,000". Measured, it is seven to twenty times that. The part the ADR priced (duration) is almost free; the part it did not price (a storage write for every keystroke, and a log line for every message) is almost all of it.

### 1.6 The monitor, the purge and the copy bucket, on their own

- **The monitor** (`apps/monitor`, `*/5 * * * *`): 8,640 runs a month. Each is one Worker request to the monitor, one to `katib-share`, one D1 read and one D1 write (`service_check`), one Durable Object request (`SELECT 1` on the `service-check` object), two R2 heads (Class B), one KV read and one KV write (the state is written at every run, `monitor.ts:289`). All of it is inside the plan's allowances; at the margin it would be about 5 cents a month, most of it the KV write.
- **The daily purge** (`0 3 * * *`): one run a day. Nothing.
- **The R2 copy bucket** (G-4, planned): the same bytes again at $0.015 a GB-month and one more Class A write per snapshot. Under today's history rule it is about $32 a month at 10,000 writers ($14 of storage and $18 of writes, about half of the R2 lines above). Deletes are free.
- **Workers Logs** keeps 7 days at no extra charge; the charge is per event, above.
- **Comment emails** go only to people in a shared project, grouped per author a few minutes at a time (`NOTICE_WAIT_MS`). A solo writer sends none. In a project of 100 people, one burst of comments emails up to 99 people: about 3.5 cents, and 99 of the account's daily sending quota, which Cloudflare does not publish ("New accounts start with a conservative daily quota", email-service/platform/limits, read 2026-09-25 for RS-3).

---

## 2. The precedents

Every product's own pricing, plan or help page, fetched on 2026-09-26. The product pages were fetched by a Sonnet 5 subagent under this pass's brief, with each quote, address and verdict kept (`precedents-raw.md` beside this file, 311 lines); Obsidian's three rows and Craft's storage row were fetched again by this pass and read the same. "First-hand" means the words were on the page fetched. The research entry `docs/studio/research/sizing-to-the-studios-own-budget.md` holds the same evidence under the corpus's rules.

### 2.1 Products of the studio's size

| Product (price) | Storage a person | Largest file | History kept | Devices | People on one item | Source, verdict |
|---|---|---|---|---|---|---|
| **Obsidian Sync Standard** ($4 a month yearly) | "1 GB"; "Version history and attachments are also counted towards your account's storage limit." | "5 MB" | "1 month" | "Unlimited"; every file, with "selective sync" per file type (images, audio, videos, PDFs) | "The maximum number of collaborators on a shared vault is 20 users." | obsidian.md/help/sync/plans, /sync/settings, /sync/collaborate; first-hand |
| Obsidian Sync Plus ($8) | "10 GB to 100 GB" | "200 MB" | "12 months" | "Unlimited" | 20 | same |
| **Craft Free** | "1 GB storage", with a separate "1,500 blocks content limit" | "25 MB media upload limit" | "Version history is kept for 7 days" (paid: "30 days") | syncs "across iPhone, iPad, Mac, and web"; offline on each | shared spaces "Not available" on Free; Team "up to 10 Plus accounts" | support.craft.do storage-usage page; craft.do/pricing; first-hand |
| **Capacities Basic** (free) | "There are no storage limits for notes and spaces." Media: "up to 5 GB total, 100 MB per month afterwards" | "There is a 100 MB limit on file uploads." | not found | "After you login, Capacities will automatically download all your notes to your device." | not found | capacities.io/pricing; docs.capacities.io; first-hand |
| **tldraw** (free) | `MAX_NUMBER_OF_FILES = 200` | `ROOM_SIZE_LIMIT_MB = 25`; an image "Defaults to 10mb" | not found | not found | not found | tldraw's own source, `packages/dotcom-shared/src/constants.ts`; tldraw.dev; first-hand (code, not a help page) |
| **Excalidraw+** (free / $6) | Free: "1 infinite scene"; Plus: "Unlimited scenes and folders"; no GB figure | "The maximum permitted size is 3MB." (an app error quoted in a GitHub issue) | not found | Plus: "Automatically sync to server" | Free: "Unlimited collaborators" | plus.excalidraw.com/pricing; GitHub issue #9485; first-hand, the file size from a bug report |
| **Standard Notes** (free / $90 / $120 a year) | Free: no file storage; Professional "100GB" | "No limit on file size (tested up to 2GB)" | Free "Current session only"; Productivity "1 Year"; a version per "changes that are made at least 5 minutes apart" | "Unlimited device sync" | no shared editing | standardnotes.com/plans; /help/26; first-hand |
| **Anytype** (free) | 2024 docs: "1GB of network backup & sync space"; a 2026 third-party tracker: "100 MB" | not found | not applicable | local-first; files "streamed to your device ... when requested", then cached | 2024 docs: "3 Space Members per shared space" | a GitHub mirror of Anytype's docs dated Apr 2024, and aiproductivity.ai; **neither first-hand of a current page** (anytype.io/pricing did not render) |
| **Reflect** ($10, no free plan) | not found | "50MB" | "revert a note to any point in time" | not found first-hand | not found | reflect.app; reflect.academy; first-hand |

**Invitations a day:** none of these eight publishes one. Not found on Obsidian, Craft, tldraw, Excalidraw+, Standard Notes, Anytype, Reflect or Capacities.

**The words at a limit, where published:** Obsidian's "Vault size over limit", with "View largest files" and "Prune" (from a mirror of Obsidian's help, not obsidian.md itself); tldraw's "File limit reached" and "You have reached the maximum number of files. You need to delete old files before creating new ones." (tldraw's PR #5448 diff); Craft's "Craft will notify you if you're nearing the limit."; Anytype's "Your spaces will stop syncing with each other through the backup node and use local sync/storage only." The grounding's tldraw words "File is getting large" and "File is full" (`reference/projects-on-the-account-grounding-2026-09-26.md` §2.7) were not found by this pass.

### 2.2 The giants, for the contrast only

| Product | Figure | Source |
|---|---|---|
| Google | "up to 15 GB" free, the figure ADR 0240 copied | support.google.com/drive/answer/2375123 (read 2026-09-25 for RS-3) |
| Notion Free | a file "Up to 5 MB"; page history "7 days"; offline pages chosen one at a time ("Toggle on Available offline"), and on paid plans "recently visited and favorited pages" | notion.com/pricing; notion.com/help/use-pages-offline; first-hand |
| Figma Starter | "Auto-save and create versions of your file every 30 minutes" … "30 days" | figma.com/pricing; first-hand |
| Google Docs | "some of your most recent files will be automatically saved offline", and File ▸ "Make available offline" | support.google.com/docs/answer/6388102; first-hand |
| Apple iCloud | "5 GB of storage for free" | support.apple.com/en-us/108047; first-hand |

**What the precedents of the studio's size agree on:** 1 GB for a person's whole account, text, versions and files together (Obsidian Standard, which is a paid plan, and Craft Free); a single file of 5 to 25 MB on the small plans (Obsidian 5, tldraw 25, Craft 25), 50 to 200 MB on paid ones; history of 7 days to a month on the entry plans (Craft Free 7 days, Obsidian Standard a month, Craft paid 30 days); every device keeping the whole library (Obsidian, Craft, Capacities), with files sometimes left to a per-device choice (Obsidian) or fetched when opened (Anytype); and 20 or fewer people on one shared item (Obsidian 20, Craft Team 10, Anytype 3). Capacities alone counts text apart from files, and leaves text unlimited.

---

## 3. The recommended numbers

Costs are a month, for 100 / 1,000 / 10,000 writers who write daily (section 1.4's writer), after the Workers Paid allowances, with every recommendation in this table and in section 4 in place. Today's figure is in brackets where the number changes the bill. Each line's cost is the part of the bill that number drives; the lines add up to section 6's totals.

| Number | Now | Recommended | Precedent of the studio's size | Cost at 100 / 1,000 / 10,000 | What the writer reads at the limit |
|---|---|---|---|---|---|
| **Storage a person** | 15 GB across owned projects (Google's free figure) | **1 GB**, text, versions and files counted together | Obsidian Sync Standard: "1 GB", "Version history and attachments are also counted towards your account's storage limit"; Craft Free: "1 GB storage". Only Capacities counts text apart (text unlimited, media "up to 5 GB total"); one number is what the two closest do | What writers really hold in the objects' SQLite: $0 / $2.60 / $35 [$0 / $4.80 / $57]. If every writer filled the limit with files in R2: $1.35 / $15 / $150 [at 15 GB: $22 / $225 / $2,250]; in SQLite instead: $19 / $199 / $1,999 [$299 / $2,999 / $29,999] | "Your projects are over the 1 GB limit." (the number changes in `a-limit-on-use.md` element 4); "Storage low", "Storage full", "Free up space" stay |
| **Largest file a material holds** (MB-3) | none named | **25 MB** | Craft Free: "25 MB media upload limit"; tldraw: `ROOM_SIZE_LIMIT_MB = 25`. Tighter: Obsidian Standard "5 MB". Looser, on paid plans: Reflect "50MB", Capacities "100 MB" | None of its own: inside the 1 GB; one R2 write a file | New: "This file is over the 25 MB limit." (the form of Notion's "Your file is over the 5MB limit of the Free Plan", already element 4's source) |
| **History kept** | every version 30 days, then 100 older unnamed a document, for as long as the project exists | **every version 30 days, then only the named ones**; named versions count toward the 1 GB | Obsidian Sync Standard: "Version history: 1 month"; Craft paid: "30 days" (Free: "7 days"). Named versions kept as Docs keeps them out of its merge ("make sure your versions aren't merged") | R2 storage and writes, with G-4's copy: $0 / $0.30 / $27 [$0.14 / $2.70 / $60, and growing about 16 MB a writer for each document ever written] | No refusal. Help's Version history: "Versions are kept for 30 days. Name a version to keep it." The terms page says the same |
| **Versions a document** | up to 100 older kept | no count: at most one every 10 minutes of writing, about 195 in a month of daily writing, gone after 30 days unless named | as above | in the row above | none |
| **People a project** | 100, and 100 invitations waiting (Better Auth's defaults) | **20**, and **20** waiting | Obsidian: "The maximum number of collaborators on a shared vault is 20 users." Craft Team: "up to 10 Plus accounts"; Anytype (2024 docs): 3 on its free plan | Comment emails: one burst reaches at most 19 people, not 99. A busy project (ten bursts a day) sends about 5,700 emails a month, about $2 past the included 3,000, against about 29,700 ($10.40) at 100 people; and it takes a fifth as much of the daily sending quota the sign-in code shares. Not in a solo writer's bill | "You can share a project with up to 20 people." (element 3's number changes) |
| **Invitations a day** | 50 in any 24 hours in an account's first month, 500 after (GitHub) | **50 in any 24 hours, for everyone** | None of the eight products of this size publishes one (section 2). GitHub's own lower figure, the one it gives a new organization | At the cap one person sends 1,500 emails a month, 53 cents [$5.25 at 500 a day]. In normal use, inside the emails row | Unchanged: "Sorry, you have exceeded your sharing quota. Try again later." |
| **Projects shared an hour** | 20 (the studio's own, `pagesCore.ts:114`) | **20**, unchanged | the studio's own cap for the reader's link; none of the eight publishes one | $0 / $0 / $0: sharing moves nothing (ADR 0248 point 3), and its emails are the invitations' | Unchanged |
| **Emails** (sign-in codes, a few invitations) | about 2 a writer a month | unchanged | | $0 / $0 / $5.95 | none |
| **Which projects each device keeps** (ACCT-6) | every project on every device | **every project's writing on every device**; a device fetches only the projects whose change time moved since its copy | Capacities: "After you login, Capacities will automatically download all your notes to your device."; Obsidian syncs "all files and folders in your vault" by default; Craft works offline on every device | $0 / $0 / about 18 cents: a catch-up is one request and 0 to 1 rows written, and what goes out is free (section 1.3) | none |
| **A material's files on a device** | every file on every device (ADR 0248 point 4) | the studio's bill is the same either way; this is the phone's own space, the writer's. If the owner wants a phone to wait for a file until it is opened, the precedents are Obsidian's per-device "selective sync" for "Images, Audio, Videos, PDFs" and Anytype's files "streamed to your device ... when requested" | as said | $0 | none |
| **Typing sent to the server** (new) | each keystroke, alone, at once | **at most every 10 s while nobody else is in the project, every 1 s while someone is; one stored row a batch** (section 4.1) | Hocuspocus `maxDebounce` "10000 (= 10s)"; y-partykit `debounceMaxWait` "default: 10000 ms"; Liveblocks `throttle` "between `16` and `1000`" ms | Rows written: $0 / $36 / $801 [$122 / $1,670 / $17,150] | none; the footer's saving states stay |
| **The caret place** (new) | after every keystroke, always | **only while another person is in the project** (section 4.2) | a designed mechanism: nobody else is there to see it | Requests: $0 / $0 / $1.20 [$0.30 / $3.60 / $36.30] | none |
| **The document's change time** (`STAMP_EVERY_MS`) | every 3 s while typing | **every 60 s** (section 4.3) | a designed mechanism; a list's "when it changed" can lag a minute | inside the typing row's rows | none |
| **Log lines** (Workers Logs) | one for every request, message and alarm | **failures and exceptions only**: invocation logs off (section 4.4) | Cloudflare's own `invocation_logs = false` | $0 / $0 / $0 [$17 / $276 / $2,872] | none |
| **How often a history snapshot is written** | 10 minutes after a change, and when the last person leaves | **unchanged, 10 minutes**; the records snapshot only when a record other than the change time changed | Standard Notes keeps a version for "changes that are made at least 5 minutes apart"; Figma Starter "every 30 minutes" | inside the history row | none |
| **The step log** (`maxStepHistory`) | 10,000 steps a document, and the steps again in the change log | **10,000, unchanged**; the change log keeps who and when, not the steps (section 4.5) | the ProseMirror reference server's `MAX_STEP_HISTORY` (the studio's own grounding) | inside the storage row | none |
| **The R2 copy bucket** (G-4) | every snapshot copied, cleared 30 days after a purge | **unchanged** | ADR 0240 point 3's 30 days, the same as D1 Time Travel and the objects' own recovery | part of the history row: $0 / about $0.15 / about $14 | none |
| **The monitor's interval** | every 5 minutes | **unchanged** | UptimeRobot's free plan, "5 min. monitoring interval" | $0 / $0 / $0 inside the plan; about 5 cents at the margin | none |
| Workers Paid | | | | $5 / $5 / $5 | |
| **A month, everything** | | | | **$5 / about $44 / about $875** [$145 / $1,960 / $20,200] | |

**An hour written together** (someone else in the project the whole hour: batches every second, the caret sent) is about 17,800 rows and 5,060 messages, six times an hour alone. A writer who works with someone else every day costs about 55 cents a month, not 9.

**What fits inside the $5 plan, with the recommendation:** about 280 daily writers with no charge beyond $5 at all (the objects' 5 GB of SQLite runs out first, and past it the charge is cents); about 590 before the first line that costs real money, rows written, passes its 50 million. Today: about 29.

---

## 4. Mechanisms that cost too much, and their cheaper forms

Four of these are the bill. The rest are small but named, so none is found again later.

### 4.1 Every keystroke is its own storage write

**What happens.** Each keystroke goes to the server alone and is written as a step row with its index row, the document's version, a change row, and, once the logs are full, the oldest step and change deleted: **7.06 rows written a keystroke** (section 1.3). At 7,500 keystrokes an hour that is 53,000 rows, **$1.59 of the $2.02 a daily writer costs**. It is linear in typing speed: a fast typist costs more than a slow one for the same hour.

**The cheaper form, and its precedents.** Send typing in batches, and store each batch as one row.
- Liveblocks' client: "The throttle time between WebSocket messages in milliseconds, a number between `16` and `1000` is allowed", default `100` (liveblocks.io/docs/api-reference/liveblocks-client, read 2026-09-26).
- Hocuspocus, the Yjs server Tiptap publishes: `debounce` "Debounces the call of the onStoreDocument hook for the given amount of time in ms", default "2000 (= 2s)"; `maxDebounce` "Makes sure to call onStoreDocument at least in the given amount of time (ms)", default "10000 (= 10s)"; "Otherwise every single update would be persisted" (tiptap.dev/docs/hocuspocus/server/configuration, read 2026-09-26).
- y-partykit, which runs on Durable Objects: its save callback's `debounceWait` "default: 2000 ms" and `debounceMaxWait` "default: 10000 ms", "called every few seconds after edits"; its snapshot mode "stores the latest document state between sessions" (docs.partykit.io/reference/y-partykit-api, read 2026-09-26).

**Recommended.**
- While nobody else is in the project, the studio sends its typing at most once every **10 seconds** (Hocuspocus's and y-partykit's 10-second maximum). While another person is in it, at most once a **second** (Liveblocks' ceiling, 1,000 ms).
- The server keeps each accepted batch as **one step row** holding its steps, not one row a step. The log's cap stays counted in steps.
- The device's own copy still saves a second after each change (`COPY_AFTER_MS`, `sharedProjectsEngine.ts:167`), so the writer's words are safe on the device before they are sent, as they are today while offline.

**What the writer loses.** Alone, the server has their words up to 10 seconds later, and their other device shows a change up to 10 seconds later. Closing the tab inside those 10 seconds meets the question a tab with unsent changes already asks. With someone else there, the others see typing arrive once a second.

**What it saves.** Measured: sending five keystrokes in one frame on today's schema already cuts rows from 7.06 to 4.5 a keystroke; the row-per-batch schema is what takes them to about 7 rows a **batch**. Alone, an hour is at most 360 batches: about 2,520 rows, not 53,000. Together, at most 3,600 batches (about 2,500 in a real hour of bursts): about 17,500. The cost stops depending on typing speed.

### 4.2 The caret is sent when nobody can see it

**What happens.** After each confirmed keystroke the studio sends its caret place (`flushPresence`), even when the writer is alone. That is 7,500 incoming messages an hour: half of the requests and half of the log events, for a caret nobody else is there to see.

**The cheaper form.** Send the caret place only while another person is in the project. A designed mechanism: the caret exists for the others (Figma's and Docs' cursors are other people's), so a writer alone loses nothing.

**What it saves.** Alone, 7,500 messages an hour to none. Together, unchanged.

### 4.3 The change time every 3 seconds

**What happens.** While typing, the studio sends the document's change time every 3 seconds (`STAMP_EVERY_MS` = 3000, `sharedProjectsEngine.ts:161`): about 1,000 records frames an hour at 4.28 rows each, 4,300 rows and 1,000 messages. It also makes every history write store a whole records snapshot again (section 4.6).

**The cheaper form.** Every **60 seconds**. What the writer loses: the "when it changed" another device or another person's library shows can be up to a minute behind while someone types. The server's own time for the list (`touch`) is written at each history write and does not change.

**What it saves.** 4,300 rows and 940 messages an hour to 260 rows and 60 messages.

### 4.4 A log line for every message

**What happens.** `apps/share/wrangler.jsonc:66` logs every invocation (`"head_sampling_rate": 1`). Workers Logs lists "WebSocket | <WebSocket Event Type>" and "Alarm" among the invocations that each write "a single invocation log". So each keystroke frame, caret frame and change-time frame is a log event: 0.48 million a daily writer a month, **$2,872 a month at 10,000 writers**. Whether a hibernated object's every message is counted exactly one event each is not stated in so many words; the dashboard's event count after a day of real use settles it (Workers, katib-share, Observability).

**The cheaper form.** Cloudflare's own switch: "Invocation logs can be disabled in wrangler by adding the `invocation_logs = false` configuration", i.e. `"observability": { "enabled": true, "logs": { "invocation_logs": false } }`. What G-3 relies on stays: "Logs include invocation logs, custom logs, errors, and uncaught exceptions", and every swallowed failure is a custom `console.error` line (`failureLog.ts`). The other documented form is sampling: "`head_sampling_rate` is set to 0.01, which means one out of every one hundred requests is logged" — but a sample drops failures too.

**What the owner loses.** A line for each request that went well. Failures, exceptions and the monitor's checks are still there.

**What it saves.** At 10,000 writers, $2,872 a month under today's code, or about $65 after 4.1 to 4.3, to about $0.

### 4.5 The change log keeps every keystroke's steps a second time

**What happens.** Each keystroke's change row stores `body: frame.steps` (`projectRoom.ts:698`), the same JSON the step row holds. Measured: 973 KB of a 2.87 MB project. Nothing reads it (`listChangesAfter`: "A body of typed steps it never needs from here").

**The cheaper form.** Keep who and when for typed steps, not the steps. The writer loses nothing. A project's storage falls to about 1.8 MB, and the writer's 15 GB count (which includes `databaseSize`) stops counting it.

### 4.6 History: every snapshot whole, 100 old versions forever, and the records again each time

**What happens.**
- A history write stores the whole document (60 KB at 10,000 words) about 6.5 times an hour of writing.
- Every unnamed version is kept 30 days; then 100 older ones per document are kept for as long as the project exists (`LIMITS.historyOlderKept`, `projectRoom.ts:1268`). That is 8 MB for every document ever written in heavily, 16 MB with G-4's copy, growing with every document a writer ever makes.
- Because the change time moves every 3 seconds, every history write also stores the project's **whole** records snapshot again (`recordsSeq > recordsWritten`, `projectRoom.ts:1146`): comments, sections, shared materials' text and versions kept as records, each time.

**The cheaper form.**
- Keep every version for 30 days, then **only the named ones** (the precedent is in section 3's history row).
- Write the records snapshot only when a record other than the change time changed.
- The 10-minute cadence (`HISTORY_EVERY_MS`) stays: it is the studio's own figure, shared with the phone's saves, and after the two changes above its cost is small (about $22 a month of Class A at 10,000 writers).

**What the writer loses.** An unnamed version older than 30 days. Naming a version keeps it.

**What it saves.** R2 per writer from about 190 MB (growing) to about 30 MB (with the copy), bounded.

### 4.7 Every project on every device (ACCT-6)

**Measured, it is cheap on the server.** A device catching up on a changed project is one socket open and one join: 0 rows written on the join, 1 on leaving with nothing changed (section 1.3). What goes out is free. So the server cost of keeping every project on every device is about one request per changed project per device per start: at 10,000 writers with two devices each and two projects changed a day, about 1.2 million requests a month, **about 18 cents** past the included million.

**Recommended, and what ACCT-6 becomes.** Keep every project's writing on every device (Apple Notes, Ulysses and Obsidian keep the whole library; ADR 0248 point 1). Fetch only the projects whose change time moved since this device's copy: the list (`GET /api/projects`) already carries it. The one thing to size is not the studio's bill but the phone's own storage: a material's files (MB-3). The precedent for that is in section 3's device row.

### 4.8 The rest, named and left as they are

- **The 10,000-step log per document** (`SHARED_PROJECT_LIMITS.maxStepHistory`, `packages/core/src/sharedProject/frames.ts:48`). It is what lets two devices' offline work merge by steps (ADR 0248's J5). After 4.5 it is about 1 MB a heavily written document; about $29 a month of SQLite at 10,000 writers. Kept.
- **The alarm's D1 writes** (`touch`, `setBytes`) at each history write: about 900 rows a writer a month, inside D1's 50 million.
- **The monitor every 5 minutes**: inside the plan (section 1.6). UptimeRobot's free plan checks every "5 min." (uptimerobot.com/pricing, read 2026-09-25 for RS-1). Kept. Its state is written to KV at every run (`monitor.ts:289`); writing it only when it changes would save the one line that costs anything at the margin (about 4 cents a month).
- **The copy bucket** (G-4): about $3 a month of storage and $11 of Class A at 10,000 writers after 4.6. Kept; the restore it gives is worth it.
- **The reader's link** (ADR 0235): a page is at most 1 MB (`HANDOFF_PAGE_LIMITS.htmlBytes`), lives at most 90 days, and a person may make 20 an hour (`pagesCore.ts:114`). At the cap (480 pages a day, each kept up to 90 days), one person could hold about 43 GB of pages in R2, about 65 cents a month. Kept.
- **Comment emails** fan out to everyone in a project. Sized by the people a project may hold (section 3).

---

## 5. Every place a number must change

Line numbers are on `main` at `d271b169`. Another builder is working in `apps/share` in its own worktree; its branch may have moved some of these lines.

### 5.1 Code constants

| File and line | Now | Becomes | Section |
|---|---|---|---|
| `apps/share/src/limits.ts:32` `invitationsFirstMonth` | 50 | 50, the one figure (or the key goes and `invitations` holds it) | 3, invitations |
| `apps/share/src/limits.ts:34` `invitations` | 500 | 50 | 3 |
| `apps/share/src/limits.ts:36` `firstMonthMs`, and `invitationsAllowed` at `:60` | 30 days, two tiers | goes, with its one caller `sharingRoutes.ts:691` | 3 |
| `apps/share/src/limits.ts:38` `peoplePerProject` | 100 | 20 | 3, people |
| `apps/share/src/limits.ts:40` `waitingPerProject` | 100 | 20 | 3 |
| `apps/share/src/limits.ts:42` `sharesAnHour` | 20 | 20 (unchanged) | 3 |
| `apps/share/src/limits.ts:44` `storageBytes` | `15 * 1024 ** 3` | `1024 ** 3` (1 GB) | 3, storage |
| `apps/share/src/limits.ts:46` `historyKeepsEveryMs` | 30 days | 30 days (unchanged) | 3, history |
| `apps/share/src/limits.ts:48` `historyOlderKept` | 100 | 0: past 30 days only named versions stay (the merge at `projectRoom.ts:1261-1297` then drops, not merges, and its editors-carrying step goes) | 3, 4.6 |
| `apps/share/src/limits.ts:1-25` the header comment, each number's source | Google, GitHub, Better Auth, Drive | the sources in section 3 | 3 |
| new: the largest file a material holds | none | 25 MB, checked where MB-3 takes the file | 3, file |
| `apps/share/src/projectRoom.ts:698` `body: frame.steps` on a typed change | the steps again | nothing for `kind: 'steps'` (who and when stay) | 4.5 |
| `apps/share/src/projectRoomStore.ts:140` `insertStep`, `:300` `appendSteps`, `listStepsFrom`, `oldestStep`, `trimSteps` | one row a step | one row a batch, the cap still counted in steps | 4.1 |
| `apps/share/src/projectRoom.ts:1146` the records snapshot's condition | any record changed since the last one | a record other than a document's change time changed | 4.6 |
| `packages/core/src/sharedProject/client.ts:546` `flushSteps` (with its callers `:312`, `:652`, `:718`) and the engine that drives it | at once, one batch in flight | at most every 10 s alone, every 1 s with someone else there | 4.1 |
| `packages/core/src/sharedProject/client.ts:562` `flushPresence`; `apps/studio/src/features/sharing/sharedProjectsEngine.ts:158` `PRESENCE_EVERY_MS` | sent always, at most 10 a second | sent only while another person is in the project; 100 ms then | 4.2 |
| `apps/studio/src/features/sharing/sharedProjectsEngine.ts:161` `STAMP_EVERY_MS` | 3000 | 60000 | 4.3 |
| `apps/share/wrangler.jsonc:66` `observability` | every invocation logged | `"logs": { "invocation_logs": false }`, the comment above it (`:59-65`) rewritten | 4.4 |
| `packages/core/src/historyCadence.ts:12` `HISTORY_EVERY_MS` | 10 minutes | unchanged | 4.6 |
| `packages/core/src/sharedProject/frames.ts:48` `maxStepHistory` | 10,000 | unchanged | 4.8 |
| `apps/monitor/wrangler.jsonc:19` cron | every 5 minutes | unchanged | 4.8 |
| `apps/studio/src/features/sharing/sharingClient.ts:161` | "You can share a project with up to 100 people." | "You can share a project with up to 20 people." | 3 |
| `apps/studio/src/features/sharing/sharingClient.ts:162`; `apps/studio/src/features/session/StudioProvider.tsx:422` | "Your projects are over the 15 GB limit." | "Your projects are over the 1 GB limit." | 3 |
| Comments naming "15 GB": `apps/share/src/projectsStore.ts:260`, `projectRoom.ts:178`, `index.ts:386`, `projectRoutes.ts:171`; "Drive's 30 days and 100 versions": `projectRoom.ts:1259` | | the new figures | |

**Tests that pin the numbers and change with them:** `apps/share/src/limits.test.ts`, `sharingRoutes.test.ts`, `projectNotices.test.ts`; `apps/studio/src/features/sharing/sharingClient.test.ts`, `features/session/StudioProvider.phoneVersions.test.tsx`; `apps/studio/e2e/limitsOnUse.spec.ts`, `e2e/phone-limits.spec.ts`; `packages/core/src/sharedProject/protocol.test.ts` (the limits snapshot, only if a limit there moves). The batching and the step rows need new server tests on the project server's own idiom (`projectRoom.test.ts`, two studios on the real core), with a rows-written count like the probe's.

**A storage migration.** One row a batch changes the `step` table's shape. The object upgrades what it holds as it reads it (G-1's `upgradeStored` is the idiom); the wire protocol does not change unless a batch's frame does.

### 5.2 The ADR lines

| Record | Line | What it says now | What changes |
|---|---|---|---|
| ADR 0240 point 4, "Invitations" (line 20) | 50 in the first month, 500 after, "GitHub's own numbers" | 50 in any 24 hours for everyone |
| ADR 0240 point 4, "Projects" (line 21) | 100 people and 100 waiting, "Better Auth's defaults"; 20 shares an hour | 20 people and 20 waiting, Obsidian's shared vault; 20 an hour stays |
| ADR 0240 point 4, "Storage" (line 22) | "15 GB across the projects a person owns, Google's free figure" | 1 GB, text, versions and files together, Obsidian Sync Standard's and Craft Free's figure |
| ADR 0240 point 4, "Version history" (line 23) | every version 30 days, then 100 older unnamed per document | every version 30 days, then the named ones only |
| ADR 0240 point 2 (line 17) | Workers Logs "on for `apps/share` and `apps/web`", every request | on, with invocation logs off for `apps/share`; failures and exceptions still written |
| ADR 0240 Units, G-4 (line 35) | the copy bucket, planned | unchanged; its cost stated |
| ADR 0244 point 1 (line 27) | "files count toward ADR 0240's 15 GB (MB-3)" | the 1 GB, and a file of at most 25 MB |
| ADR 0244 Units, MB-3 (line 58) | "stored by the server under ADR 0240's limit" | adds: in R2 (not the object's SQLite, which costs 13 times as much a GB), at most 25 MB a file |
| ADR 0248 point 1 (line 25) | "Each device keeps a copy of every project" | stays; a device fetches only the projects whose change time moved |
| ADR 0248 point 9 (line 53) | "A writer has 15 GB" | 1 GB |
| ADR 0248 point 11 (lines 58-60) | "about 10 to 30 cents a month for each writer … about $100 to $300 a month at 1,000 … $1,000 to $3,000 at 10,000", "the server is awake while a writer writes" | the measured figures of section 1 and, once 4.1 to 4.6 land, section 6's; the cost is storage writes per keystroke, not time awake |
| ADR 0248 Units, MB-3 (line 76) | "under the 15 GB" | under the 1 GB, 25 MB a file |
| ADR 0248 Units, ACCT-6 (line 81) | "Every project kept on every device" | adds: only projects whose change time moved are fetched |
| ADR 0236 S-7 | "the history kept as long as the project exists" | already overtaken by ADR 0240 point 4; carries a pointer to it |

A new unit is needed for 4.1 to 4.5 (the typing batches, the caret, the change time, the logs, the change log's bodies). It belongs to ADR 0248's row, before ACCT-3 moves every signed-in writer's typing onto the server, and needs an ADR number claimed first (ADR 0185).

### 5.3 The public pages

| Page | Line | Now | Becomes |
|---|---|---|---|
| `apps/web/src/pages/en/terms.astro` | 135-136 | "You can send up to 50 invitations in any 24 hours while your account is less than a month old, and up to 500 after that." | "You can send up to 50 invitations in any 24 hours." |
| same | 139-140 | "A project can have up to 100 people and up to 100 invitations waiting. You can share up to 20 projects an hour with other people." | 20 people and 20 invitations waiting; the second sentence stays |
| same | 143 | "The shared projects you own can hold up to 15 GB in all." | "The projects you own can hold up to 1 GB in all. A file can be up to 25 MB." ("shared" goes: under ADR 0248 every project on the account counts) |
| same | 146-148 | "every version of a document is kept for 30 days. After that, versions without a name are merged until 100 older ones are left for each document. Named versions are always kept." | "every version of a document is kept for 30 days. After that, only named versions are kept." |
| same | 49-58 (the evidence comment) | quotes ADR 0240's old lines | the new ADR lines |
| `apps/web/src/pages/en/privacy.astro` | 145 | "A shared project and its history stay on the server until it is deleted forever." | untrue since G-2; the history is kept as the terms page says (ACCT-9 rewrites this page) |
| same | 75 (evidence comment) | "the history kept as long as the project exists" | ADR 0240 point 4 |
| `apps/web/src/pages/en/help.astro` | 108 | no number | none to change here; ACCT-9 rewrites its "Nothing is uploaded" sentence for ADR 0248 |

### 5.4 The pattern record and Help

| Record | Where | Now | Becomes |
|---|---|---|---|
| `docs/studio/reference/patterns/a-limit-on-use.md` | Differences, element 3 (line 39) and messages (line 47) | "You can share a project with up to 100 people." with "Better Auth's `membershipLimit` of 100" | "You can share a project with up to 20 people.", Obsidian's "The maximum number of collaborators on a shared vault is 20 users." added to Sources |
| same | element 4 (line 40) and messages (line 48) | "Your projects are over the 15 GB limit." | "Your projects are over the 1 GB limit.", with Obsidian's "Storage: 1 GB" and Craft's "1 GB storage" in Sources |
| same | new element and message | none | "This file is over the 25 MB limit." (Notion's "Your file is over the 5MB limit of the Free Plan", already row 4's source, with the studio's number from Craft's "25 MB media upload limit") where MB-3 refuses a file |
| same | the header's pointer to where the numbers come from | ADR 0240, `limits.ts` | unchanged |
| `docs/studio/reference/patterns/moving-work-to-the-account.md` | line 46 | "Your projects are over the 15 GB limit." | 1 GB |
| `docs/studio/reference/patterns/journeys/projects-on-the-account.md` | line 44, and the Google One source at line 17 | "15 GB … Google's free figure" | 1 GB, Obsidian's and Craft's |
| `apps/studio/src/pages/help/helpContent.ts` | 1561, "Version history" | "Name a version to keep it at the top." | "Versions are kept for 30 days. Name a version to keep it." (checked against `ai-writing-signs.md`) |
| same | new entry beside it, if the owner wants one | none | Help names no limit today; the terms page holds them. None added. |

---

## 6. For the owner, in short

**What you would pay a month**, for writers who each write about an hour every day:

| | 100 writers | 1,000 writers | 10,000 writers |
|---|---|---|---|
| The code as it is today | about $145 | about $1,960 | about $20,200 |
| With these changes | **$5** (the plan you already pay) | **about $44** | **about $875** |

A writer who signs in and never writes costs nothing you would notice. A writer on two devices costs the same as on one. About 280 daily writers fit inside the $5 plan with no extra charge at all, and about 590 before the extra reaches a dollar or two. Today about 29 fit.

**Why today's figure is high.** The server staying awake costs almost nothing: Cloudflare stops that clock between messages. The cost is two things the earlier sums did not count: every letter typed is saved as seven rows in the project's database, and every message writes a log line. Both are billed per row and per line. ADR 0248's "10 to 30 cents a writer" is about $2 as the code stands.

**What changes for the writer.**
- **Room:** 1 GB for everything they keep, words, versions and files together, as Obsidian and Craft give. That is room for several hundred finished scripts, or about forty large files. When it runs low they see "Storage low", then "Storage full", and typing never stops.
- **Files:** up to 25 MB each, as Craft's free plan allows.
- **History:** every version for 30 days, then the ones they named, kept for good. Obsidian keeps a month; Craft keeps 30 days.
- **People:** up to 20 in a project, as Obsidian's shared vaults allow; 50 invitations a day.
- **Devices:** every project on every device they sign in on, as now.
- **Saving:** their words save on their device at once, as now. Working alone, they reach the server within 10 seconds; with someone else in the project, within a second. Nothing else looks different.

**What you decide.** The five limits (1 GB, 25 MB, 30 days then named, 20 people, 50 a day), and whether the owner-facing log keeps a line for every request that went well. Without the typing and logging changes, the new limits alone save little: storage was never the big cost.

---

## 7. What this pass could not settle

- **The log events per message.** Cloudflare's page lists WebSocket events among the invocations that each write one log, and does not say in so many words that a hibernated object's every message is one event. The dashboard's event count for `katib-share` after a day of real use settles it.
- **Production rows written.** Measured in workerd under `wrangler dev`, the same runtime Cloudflare runs, with its own `rowsWritten` counter. The account's own figure (dashboard, Durable Objects, `ProjectRoom`, rows written) after a week of the owner's own writing confirms it.
- **Handler time in production.** Too small to time locally; modelled at 1 ms a message (2 ms a batch) and 300 ms a history write.
- **Keystrokes an hour.** 7,500 is an assumption; no study of writers was read for it. Today's cost moves with it; the recommended cost barely does, since batches are counted by time.
- **The records snapshot's size** in a real project (taken as 20 KB). A project with long shared materials or versions kept as records is larger, which is why 4.6 matters.
- **Anytype's current numbers.** Its pricing page did not render; the figures seen were a 2024 mirror and a third-party tracker.
- **Email Service's daily quota** for this account, still unpublished (ADR 0240's stated limit).

---

## Addendum 2026-10-16 — S-14's history rule

**Provenance:** Claude Sonnet 5.5 · subagent · 2026-10-16

S-14 (`8aed43b1`) changed when the share server keeps a version. Before: 10 minutes after the first change since the last version, and once when the last person left (`onClose`). Now (`armHistory`, `packages/core/src/historyCadence.ts`): 2 minutes after the last change (`HISTORY_QUIET_MS`), and never later than 10 minutes after the first change since the last version (`HISTORY_EVERY_MS`), as Notion does it. Nothing is written when the last person leaves. This addendum prices that change on R2, with G-4's copy bucket counted. Sections 1 to 7 above are left as they were written.

**Rates:** section 1.1's, unchanged: R2 stored $0.015 a GB-month past 10 GB; Class A $4.50 a million past 1 million; deletes free. Not searched again.

**Method:** section 1.4's writer (30 days a month, one hour a day, one project, a 10,000-word document of 60 KB) and the code as ADR 0249 left it (COST-1 landed). The same assumptions for both rules:
- A version writes the changed document (60 KB) to the first bucket and again to the copy bucket. Two Class A writes.
- A records snapshot (20 KB) is written only when a record other than a change time changed (ADR 0249 point 6). Section 3's recommended-state figures ($0 / $0.30 / $27) come out only if that is 97.5 a month (about three a day). It is held at 97.5 under both rules: it follows when records change, not how many versions are kept.
- Stored bytes are the 30-day steady state; older unnamed versions are merged away. Named versions and on-demand ones ("Name current version", a restore) are left out, as before. The merge's reads are Class B, far inside the 10 million included.
- **Versions an hour is the new unknown.** The old rule is section 1.4's 6.5. Under the new rule the count follows the pauses: a pause over two minutes ends a version, a long run of typing still keeps one every ten minutes. The base case is an hour typed as ten bursts, each followed by a pause over two minutes (about 40 minutes of typing, as section 3's "2,500 batches in a real hour of bursts"): **10 an hour**. That is an assumption; no study of writers was read. The first table also shows 7 (no pause over two minutes) and 12 (a pause every five minutes).

| Per writer, a month | Old rule (6.5 an hour) | New, 7 an hour | **New, 10 an hour (base)** | New, 12 an hour |
|---|---|---|---|---|
| Document snapshots | 195 | 210 | **300** | 360 |
| R2 Class A, both buckets (documents and records, twice) | 585 | 615 | **795** | 915 |
| R2 stored, both buckets | 27.3 MB | 29.1 MB | **39.9 MB** | 47.1 MB |

| R2 a month | 100 writers | 1,000 writers | 10,000 writers |
|---|---|---|---|
| Old rule: Class A (585 each; 1 M included) | 0.06 M → $0 | 0.59 M → $0 | 5.85 M → 5 M billable → $22.50 |
| Old rule: stored (27.3 MB each; 10 GB included) | 2.7 GB → $0 | 27.3 GB → $0.26 | 273 GB → $3.95 |
| **Old rule, R2 in all** | **$0** | **$0.26** | **$26.45** |
| New rule, base: Class A (795 each) | 0.08 M → $0 | 0.80 M → $0 | 7.95 M → 7 M billable → $31.50 |
| New rule, base: stored (39.9 MB each) | 4.0 GB → $0 | 39.9 GB → $0.45 | 399 GB → $5.84 |
| **New rule, base, R2 in all** | **$0** | **$0.45** | **$37.34** |
| Change | $0 | +$0.19 | +$10.89 |
| New rule at 7 an hour / at 12 an hour | $0 / $0 | $0.29 / $0.56 | $31.22 / $47.42 |

Section 3's own figures for the old rule, $0 / $0.30 / $27, are these numbers rounded. At 100 writers both rules are inside every R2 allowance, and at 1,000 writers the new rule is still under 1 million Class A writes.

**What S-14 changes beyond R2, read from the code, not measured.** `armHistory` now runs on every accepted change and stores the new due time with `setMeta(HISTORY_DUE)`. Before, it returned at once when a time was already set. With typing batched at most every 10 seconds alone, that is up to 360 more small writes an hour. Add the alarm waking more than once a version (each early wake sets the alarm again) and the extra versions' own history rows (8.6 rows a history write, section 1.3). Together that is about 12,100 more Durable Object rows written a writer a month, on a base of about 85,000 (section 3's $36 / $801 lines). At $1.00 a million rows: nothing at 100 writers (9.7 M against 50 M included), about +$12 at 1,000, about +$121 at 10,000. If the key's index counts as a second row for each write, double those. This is the larger part of S-14's cost, and the only part that rests on an unmeasured assumption (one row for `setMeta`); a probe like section 1.3's would settle it. The rows-written line passes its 50 million at about 515 daily writers, not 590.

**Do ADR 0249's limits still hold? Yes.** Every limit in its point 1 (1 GB, 25 MB, 30 days then named, 20 people, 50 invitations a day, 20 shares an hour) is untouched: a month of history is about 20 MB a document in the first bucket, against 1 GB. What moves is point 9's cost: R2 about +$0.19 a month at 1,000 writers and +$10.89 at 10,000 (1.2% of $875). Counting the unmeasured Durable Object writes, $44 becomes about $56 at 1,000 and $875 about $1,000 at 10,000. The $5 at 100 writers holds. About 280 daily writers still fit inside the plan with no further charge (the objects' 5 GB runs out first).

**Lines this leaves stale, not edited here:**
- Section 1.2 and the 6.5-an-hour arithmetic in 1.4 and 4.6 state the old rule.
- Section 3, "How often a history snapshot is written" ("10 minutes after a change, and when the last person leaves") and "Versions a document" ("about 195 in a month"; now about 300 at the base case).
- ADR 0249 point 6 ("The 10-minute cadence stays"): the ten minutes is now the ceiling, with the two-minute rule below it.

_Later the same day (main session):_ the per-change write of the history's due time is gone. `armHistory` stores the time once a version, at its first change, keeps the last change in memory, and the alarm moves itself on when typing went on (`projectRoom.test.ts`, "stores the history's time once a version"), so the Durable Object rows estimated above are not written. The R2 figures above stand.
