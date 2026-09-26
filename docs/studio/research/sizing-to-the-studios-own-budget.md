# Sizing costly numbers to the studio's own budget: products of its size, and what Cloudflare bills

**Provenance:** Claude Opus 5.5 · subagent · 2026-09-26

**Index summary:** Obsidian Sync Standard and Craft Free give 1 GB with everything counted; files of 5 to 25 MB; history of a month (7 days on Craft Free); every device keeps the whole library; Obsidian caps a shared vault at 20. Cloudflare bills a hibernating object nothing between messages, and bills every SQLite row written, deletes and index rows included: the studio's server writes 7 rows a keystroke.

_Method. Asked by the owner's "we dont have as much resources as google" (2026-09-26), for ADR 0240 point 4, ADR 0244 (MB-3) and ADR 0248. Read first: this index, `running-live-shared-editing.md` (Cloudflare's rate card, 2026-09-17), `projects-kept-on-the-account.md`, `../reference/service-gaps-design-2026-09-25.md` (RS-3's sources) and `../reference/projects-on-the-account-grounding-2026-09-26.md`. Nothing below repeats those; it adds what they lacked. The product pages in section 2 were fetched by a Sonnet 5 subagent under this pass's brief, each quote with its address and verdict; this pass fetched Obsidian's plans and collaborate pages and Craft's storage page again and read the same words. Section 1's Cloudflare pages and section 3's library docs were fetched by this pass. The analysis that uses all of it, with the cost model and the recommended numbers, is the main session's to file; this entry is the evidence._

## 1. What Cloudflare bills, read on 2026-09-26

Pages as Markdown from developers.cloudflare.com, with their own "Last updated" dates. `running-live-shared-editing.md` §2 already holds the Durable Object rate card; these are the lines it did not have.

- **A hibernating object costs nothing between messages.** "Durable Objects that are idle and eligible for hibernation are not billed for duration, even before the runtime has hibernated them." And: "Calling `accept()` on a WebSocket in an Object will incur duration charges for the entire time the WebSocket is connected. It is recommended to use the WebSocket Hibernation API to avoid incurring duration charges once all event handlers finish running." Duration "charges for the 128 MB of memory your Durable Object is allocated, regardless of actual usage." The page's Example 4 bills 100 objects with 100 hibernatable sockets each only for "1 second each minute" of handler time. (durable-objects/platform/pricing, last updated Aug 25 2026.) Verdict: confirmed first-hand.
- **What stops hibernation.** "Hibernation can only occur if **all** of the conditions below are true": no `setTimeout`/`setInterval`, no in-progress awaited `fetch()`, "No WebSocket standard API is used", no request or event still being processed, no outbound socket; after "10 seconds of no incoming request or event". (durable-objects/concepts/durable-object-lifecycle, Jul 3 2026.) Confirmed first-hand.
- **Every row written is billed, deletes and index rows included.** "Rows written: First 50 million / month included + $1.00 / million rows"; "Each `setAlarm()` is billed as a single row written."; "Deletes are counted as rows written."; the limits "match D1 pricing", whose page says "Indexes will add an additional written row when writes include the indexed column" and "A row that is 1 KB and a row that is 100 KB both count as one row." (durable-objects/platform/pricing; d1/platform/pricing, Apr 21 2026.) Confirmed first-hand.
- **Rounding.** "billable usage is rounded up to the next billable unit before the corresponding rate is applied. For example, 500,000 GB-s of billable compute duration is rounded up to 1,000,000 GB-s". R2: "If you have performed one million and one operations, you will be billed for two million operations." Confirmed first-hand.
- **Workers Logs writes one event per invocation, WebSocket events included.** "Each Workers invocation returns a single invocation log"; the list of invocation handlers includes "WebSocket | <WebSocket Event Type>" and "Alarm | <Scheduled Time>". "Invocation logs can be disabled in wrangler by adding the `invocation_logs = false` configuration." "Logs include invocation logs, custom logs, errors, and uncaught exceptions." Paid: "20 million included per month +$0.60 per additional million", "7 Days". (workers/observability/logs/workers-logs, Aug 11 2026.) Confirmed first-hand. **Not stated:** whether each message a hibernated object receives is counted as exactly one event.
- **Email Service.** "3,000 included per month, then $0.35 per 1,000 emails"; "Emails that hard-bounce or are otherwise accepted by Email Service count toward the quota." (email-service/platform/pricing, Jun 9 2026.) Confirmed first-hand; the same figures as `sign-in-on-cloudflare.md` §3.
- **R2 and Workers**, unchanged from the corpus: R2 "$0.015 / GB-month", Class A "$4.50 / million", Class B "$0.36 / million", free "10 GB-month", "1 million" Class A, "10 million" Class B, egress free (r2/pricing, Aug 7 2026); Workers Standard "10 million included per month +$0.30 per additional million", "30 million CPU milliseconds included" (workers/platform/pricing, Aug 28 2026).

## 2. Products of the studio's size

Fetched 2026-09-26 unless marked. "First-hand": the words were on the page fetched.

| Product | Fact | Words | Address | Verdict |
|---|---|---|---|---|
| Obsidian Sync | price | "$4 USD Per user, per month, billed annually" | obsidian.md/pricing | first-hand |
| Obsidian Sync Standard | storage, largest file, history, devices | "1 GB"; "5 MB"; "1 month"; "Unlimited" | obsidian.md/help/sync/plans | first-hand, fetched twice |
| Obsidian Sync Plus | the same | "10 GB to 100 GB"; "200 MB"; "12 months"; "Unlimited" | same | first-hand |
| Obsidian Sync | what counts | "Version history and attachments are also counted towards your account's storage limit." | same | first-hand |
| Obsidian Sync | every file on every device, by type | "By default, Obsidian Sync activates selective sync for the following file types: Images, Audio, Videos, PDFs"; "By default, Obsidian syncs all files and folders in your vault." | obsidian.md/help/sync/settings | first-hand |
| Obsidian Sync | people on a shared vault | "The maximum number of collaborators on a shared vault is 20 users."; "Joining a shared vault does not count towards your vault limit." | obsidian.md/help/sync/collaborate | first-hand, fetched twice |
| Obsidian Sync | words at the limit | "Vault size over limit", "View largest files", "Prune" | obsidianmd-obsidian-help.mintlify.app/sync/troubleshoot (a mirror; obsidian.md's own page did not hold the passage) | first-hand of a mirror only |
| Craft Free | storage, blocks, file | "1 GB storage"; "1,500 blocks content limit"; "25 MB media upload limit" | support.craft.do/en/account-and-subscription/storage-and-recovery/storage-usage | first-hand, fetched twice |
| Craft paid | storage | "Each space can hold up to 1 TB of content" | same | first-hand |
| Craft | history | Free: "Version history is kept for 7 days"; "Plus/Family/Team: 30 days" | support.craft.do (Subscription and Billing section); craft.do/pricing | first-hand |
| Craft | devices | "Free: Available (syncs across iPhone, iPad, Mac, and web)"; "offline editing across multiple devices" | craft.do/pricing; support.craft.do | first-hand |
| Craft | people | shared spaces "Not available" on Free; Team "up to 10 Plus accounts" (a search summary elsewhere says 25, unreconciled) | craft.do/pricing (prices shown in AED) | first-hand; the 25 search summary only |
| Craft | words near the limit | "Craft will notify you if you're nearing the limit." | support.craft.do storage-usage page | first-hand |
| Capacities Basic (free) | text and media apart | "There are no storage limits for notes and spaces."; "Media uploads up to 5 GB total, 100 MB per month afterwards" | docs.capacities.io/faq/account/storage-limits; capacities.io/pricing | first-hand |
| Capacities | largest file | "There is a 100 MB limit on file uploads." | docs.capacities.io/reference/basic-types/files | first-hand |
| Capacities | devices | "After you login, Capacities will automatically download all your notes to your device." | docs.capacities.io/misc/offline-support | first-hand |
| tldraw (free) | files, file size | `MAX_NUMBER_OF_FILES = 200`; `MAX_NUMBER_OF_WORKSPACES = 20`; `ROOM_SIZE_LIMIT_MB = 25` | raw.githubusercontent.com/tldraw/tldraw/main/packages/dotcom-shared/src/constants.ts (the code tldraw.com runs; no help page states them) | first-hand of source |
| tldraw | image size | `maxAssetSize` "Defaults to 10mb (10 * 1024 * 1024)." | tldraw.dev/reference/tldraw/TldrawBaseProps | first-hand |
| tldraw | words at the limit | "File limit reached"; "You have reached the maximum number of files. You need to delete old files before creating new ones." | tldraw's PR #5448 diff | first-hand of source |
| Excalidraw+ | plans | "Free forever", "1 infinite scene", "Unlimited collaborators"; Plus "$6 a month per user", "Unlimited scenes and folders", "Automatically sync to server" | plus.excalidraw.com/pricing, /plus | first-hand |
| Excalidraw | pasted image | "File is too large. The maximum permitted size is 3MB." | github.com/excalidraw/excalidraw/issues/9485 (a bug report quoting the app) | first-hand of the issue |
| Standard Notes | plans | "Standard - Free ($0/year)", "Productivity - $90/year", "Professional - $120/year"; Professional "100GB encrypted cloud storage", "No limit on file size (tested up to 2GB)" | standardnotes.com/plans | first-hand |
| Standard Notes | history | Free "Current session only"; Productivity "1 Year"; Professional "Unlimited"; "Each version of the note is based on changes that are made at least 5 minutes apart." | standardnotes.com/plans; /help/26 | first-hand |
| Standard Notes | devices | "Unlimited device sync on web, desktop, and mobile" | standardnotes.com/plans | first-hand |
| Anytype | free storage, people | "1GB of network backup & sync space"; "3 Space Members per shared space" (docs dated Apr 2024); a 2026 tracker says "Free: 100 MB of remote storage" | a GitHub mirror of Anytype's docs; aiproductivity.ai | **not first-hand of a current page**: anytype.io/pricing did not render |
| Anytype | files on devices | files are "streamed to your device from the backup node or your devices on the network" when requested, then cached | doc.anytype.io/anytype/data/storage.md | first-hand |
| Anytype | words at the limit | "Your spaces will stop syncing with each other through the backup node and use local sync/storage only." | doc.anytype.io/anytype/resources/memberships.md | first-hand |
| Reflect | price, file, history | "$10/month (billed annually)"; attachments "50MB"; "revert a note to any point in time" | reflect.app; reflect.academy/attachments, /note-history | first-hand |

**Not found on any page opened:** an invitation rate limit at any of the eight; Excalidraw+'s storage and history; tldraw's history and people per file; Capacities' history and people; Reflect's storage and people; Ulysses' and Bear's storage and file limits. The grounding's tldraw words "File is getting large" and "File is full" (`../reference/projects-on-the-account-grounding-2026-09-26.md` §2.7) were searched for and not found.

**For contrast only:** Notion Free, a file "Up to 5 MB" and page history "7 days", offline chosen per page ("Toggle on Available offline"), and "If you're on a paid plan, Notion automatically makes your recently visited and favorited pages available offline" (notion.com/pricing; notion.com/help/use-pages-offline). Figma Starter: "Auto-save and create versions of your file every 30 minutes … 30 days" (figma.com/pricing). Google Docs: "If you have enough storage, some of your most recent files will be automatically saved offline." (support.google.com/docs/answer/6388102). Apple: "5 GB of storage for free" (support.apple.com/en-us/108047). All first-hand.

## 3. How live-editing servers batch what they store

- **Liveblocks** client `throttle`: "The throttle time between WebSocket messages in milliseconds, a number between `16` and `1000` is allowed.", default `100` (liveblocks.io/docs/api-reference/liveblocks-client). First-hand.
- **Hocuspocus** (Tiptap's Yjs server): `debounce` "Debounces the call of the onStoreDocument hook for the given amount of time in ms.", default "2000 (= 2s)"; `maxDebounce` "Makes sure to call onStoreDocument at least in the given amount of time (ms).", default "10000 (= 10s)"; "Otherwise every single update would be persisted" (tiptap.dev/docs/hocuspocus/server/configuration). First-hand.
- **y-partykit** (Yjs on Durable Objects): snapshot mode "stores the latest document state between sessions"; history mode's `maxBytes` "any number below 10MB"; the save callback's `debounceWait` "default: 2000 ms", `debounceMaxWait` "default: 10000 ms", "called every few seconds after edits" (docs.partykit.io/reference/y-partykit-api). First-hand.

## 4. A measurement: what the studio's project server writes

A scratch Worker ran `apps/share`'s real `ProjectRoomCore` and `ProjectRoomStore` (main at `d271b169`) with the tests' own harness over a real Durable Object's SQLite in workerd 1.20260916.1 under `wrangler dev` 4.133.0, and summed the cursor's `rowsWritten`, the platform's billing counter, while typing one character at a time into a 10,000-word document.

| Per call | Rows written |
|---|---|
| a keystroke, step log under 10,000 steps | 5.0 |
| a keystroke, logs full (10,000 steps) | 7.06 |
| five keystrokes in one frame, logs full | 4.5 each |
| a caret-place frame | 0 |
| a change-time records frame | 4.28 |
| a history write from the alarm | 8.6 |
| a second device joining and leaving, nothing changed | 1 |

The project then held 2.87 MB of SQLite: the step log 950 KB, the change log's copies of the same steps 973 KB (never read back), the checkpoint 72 KB. Server work was under 0.05 ms a frame on a laptop (workerd's clock stands still while code runs, so this is the whole run's wall time divided). A measurement of the code on that day, not of writers: how many keystrokes a writer makes in an hour was not measured.
