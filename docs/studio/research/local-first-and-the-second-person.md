# Local-first software and the second person — what actually leaves the machine

**Provenance:** Claude Opus 5 · subagent · 2026-09-03

**Index summary (moved from `INDEX.md` 2026-09-17, ADR 0154's one-line-per-entry rule; text unchanged):** a DISCOVERY pass that **inverts its own question**: collaboration is ideal 4 of the seven that define local-first (Ink & Switch, April 2019) and ideal 3 is "the network is **optional**", so a tool that cannot hand work to a second person is incomplete, not purer.

**Index summary (moved from `INDEX.md` 2026-09-04, ADR 0154's one-line-per-entry rule; text unchanged):** The real conflict is with end-to-end encryption, not with local-first. Six shapes differing in one variable — what leaves the machine — of which the file and the rendered copy engage the promise not at all. In every product surveyed the paywall sits on the network boundary or on polish, never on writing; Obsidian sells two servers on two units (Sync per user, Publish **per site**) and never blurs "we can't read your data" into "private by default". Checked 2026-09-03

**Index summary:** a DISCOVERY pass on how local-first, file-based and offline-first products
resolve the apparent tension between "the work stays on your machine" and "you still have to
give it to somebody". The premise turns out to be inverted: **collaboration is ideal 4 of the
seven that define local-first software** (Ink & Switch, April 2019), and ideal 3 is "the network
is **optional**", not absent. The real conflict is with end-to-end encryption, not with
local-first. Six structural shapes exist, differing in exactly one variable — what leaves the
machine — and the first two of them do not engage the promise at all. In every product surveyed
the paywall sits on the network boundary or on polish, never on writing. Checked 2026-09-03.

_Method note: `INDEX.md` and [`local-first-data-safety.md`](local-first-data-safety.md) were
read first and are cited, not re-bought. Research ran as a subagent pass with primary pages
fetched by the main session; claims that could not be verified live are marked **not confirmed
this pass** rather than asserted. Corrections to the pass's own first assumptions are kept
visible in §6._

## 1. The definition itself demands collaboration

The founding statement is Ink & Switch's essay **"Local-first software: You own your data, in
spite of the cloud"** ([inkandswitch.com/essay/local-first](https://www.inkandswitch.com/essay/local-first/),
April 2019, by Martin Kleppmann, Adam Wiggins, Peter van Hardenberg and Mark McGranaghan;
checked 2026-09-03). Its seven ideals, as the essay names them:

1. No spinners: your work at your fingertips
2. Your work is not trapped on one device
3. **The network is optional**
4. **Seamless collaboration with your colleagues**
5. The Long Now
6. Security and privacy by default
7. You retain ultimate ownership and control

On ideal 4, verbatim: *"Support real-time collaboration that is on par with the best cloud apps
today, or better"* — the essay explicitly includes simultaneous editing and proposed changes. On
ideal 3, verbatim: *"The user can read and write this data anytime, even while offline. It is
then synchronized with other devices sometime later, when a network connection is available."*

Read ideal 3 closely. *Optional*, not absent; and *"it is then synchronized"* assumes
synchronisation happens. **A local-first tool that cannot hand work to a second person is not a
purer local-first tool. It is an incomplete one, failing ideal 4.** The design question is not
"how do we permit sharing despite the promise" but "how do we build ideal 4 without breaking
ideals 6 and 7".

## 2. Six shapes, sorted by what leaves the machine

| # | Shape | What leaves | Where it lands | What the recipient gets | What they can send back | Confirmed example |
|---|---|---|---|---|---|---|
| 1 | **The file** | a self-contained document, once, as bytes the writer already has | wherever the writer puts it | a copy, frozen at the moment of sending | another file | universal; Obsidian's whole model rests on plain Markdown files; Excalidraw's only durable export is a manual `.excalidraw` file (corpus) |
| 2 | **A rendered copy** | a read-only rendering — HTML, PDF — not the editable source | the publisher's hosting | a page to read | nothing, in-band | Obsidian Publish; Joplin "Publish note" ▸ "Copy shareable link" |
| 3 | **An encrypted blob the vendor cannot read** | the document, encrypted client-side, plus a readable metadata shadow | the vendor's servers | nothing, unless they hold the key | edits, the same way | Obsidian Sync; Standard Notes |
| 4 | **Bring your own transport** | the document, into a service the *writer* chose | somewhere the app never sees | whatever that service gives | whatever that service allows | Joplin: *"Joplin Cloud, Nextcloud, S3, WebDAV, Dropbox, OneDrive or the local filesystem"* |
| 5 | **Peer-to-peer** | the document, machine to machine | only the two machines, plus a signalling hop | a live copy | live edits | candidates located, none confirmed this pass: Anytype `any-sync`, Peerdraft, Yjs `y-webrtc`, Syncthing |
| 6 | **Nothing at all** | nothing; the tool refuses | — | — | — | Scrivener ships no sharing feature; its answer is shape 1 |

**Two things a designer should not miss.**

**Shapes 1 and 2 do not engage the local-first promise at all, and both are already how most
writers hand work over.** A rendered copy leaving the machine is not the same event as the
document leaving the machine, and a file the writer themselves attached to an email is not the
app doing anything. The tension the question names begins at shape 3, when the app holds a copy
somewhere the writer did not put it.

**The recipient's capability is a separate axis, and there is no convention to transcribe.**
Obsidian's shared vault gives the recipient owner-equivalent write on everything with no
read-only option; Joplin's publish link gives the recipient nothing back at all. Two products in
the same category, opposite extremes, neither treated as a defect by its maker.

## 3. The real conflict is end-to-end encryption, not local-first

A server that cannot decrypt content cannot render it, index it, or serve it to a browser that
does not hold the key. So every "share this encrypted thing with a person who has no key"
feature must do one of four things:

1. **Move the key out of band.** Obsidian's shared vaults do this: with an E2E remote vault,
   collaborators must enter the encryption password when they set up the vault. The vendor never
   holds it; the humans carry it.
2. **Put the key where the server structurally cannot read it but a browser can** — the URL
   fragment, which browsers do not transmit to the server. The standard trick for encrypted
   share links. Candidates located, **not confirmed this pass**: Excalidraw's shareable links,
   Proton Drive public links, ente's albums.
3. **Drop encryption for the shared copy.**
4. **Refuse to ship sharing.**

**Obsidian is the cleanest case because its two products land in two different places and it
never blurs the claims.** Sync says *"Your data is automatically secured using AES-256, the
strongest encryption standard"*. Publish says *"private by default"* with *"password
protection"* available to *"restrict access"* — which is **access control, a categorically
weaker guarantee than "we can't read your data"**, and Publish correctly never claims the
latter. That distinction is the one a product's own copy is most likely to blur.

Secondary reporting dated March 2025 states that Proton Drive and Proton Docs — an explicitly
end-to-end-encrypted suite — shipped collaboration with people who have no Proton account. The
mechanism is **not confirmed this pass**; the point recorded here is only that the "encrypted
and shareable with a stranger" problem has a shipped commercial answer, not how it is built.

## 4. The commercial shape

| Product | The app itself | What is sold | Price, verbatim | What the free tier will not do |
|---|---|---|---|---|
| **Obsidian** | free and uncapped: *"Free without limits. No sign-up required. No strings attached."* | a **server**, twice over: Sync (per user) and Publish (per site) | Sync *"$4 USD/month"* yearly / *"$5"* monthly; Sync Plus *"$8"*/*"$10"*; Publish *"$8"*/*"$10"* per site; Catalyst *"$25 USD (one-time)"*; Commercial *"$50 USD per user per year"* | move a vault between devices; put a note on the web; share a vault |
| **Standard Notes** | free tier includes **E2E encryption and unlimited device sync** | the **editing surface** and file storage | *"$90/year"* / *"$120/year"* | rich text, markdown, spreadsheets, folders, revision history, large-file storage |
| **Joplin** | free and open source, syncs to seven targets including the local filesystem | **hosted** sync, tiered by storage | Basic *"2.99€ /month"* (yearly *"2.40€"*); Pro *"5.99€"*/*"4.79€"*; Pro 100 GB *"9.99€"*/*"7.99€"*; Teams *"7.99€"*/*"6.69€"* per user | share a notebook, email-to-note, customise the publishing banner |

**Three findings a pricing decision can turn on.**

1. **The paywall sits on the network boundary or on polish, never on writing.** Not one of these
   products degrades the act of writing in its free tier. Obsidian gives away every editor
   feature and charges for the wire; Standard Notes gives away the wire and charges for the
   editors; Joplin gives away both and charges for hosting the wire. **A local-first tool that
   gated writing features would be alone in this set.**
2. **The paid allowances are small, and prose fits inside all of them several times over.**
   1 GB is Obsidian Sync's entry allocation, with a 5 MB per-file ceiling that would refuse most
   video and many PDFs. A text-only studio's documents are tiny by comparison, which is a real
   structural advantage.
3. **Nobody sells "sharing" as its own named product.** It is always a line item inside a sync
   or hosting subscription priced by storage.

## 5. What this leaves for a studio whose core job is the hand-off

The evidence points at a shape no single product ships, stated here as an honest synthesis of
separately-proven parts rather than a transcribed precedent: **a per-destination,
access-controlled, read-and-comment copy that expires, priced to the sender.** That is
Obsidian Publish's billing unit, Filestage's recipient policy and Final Draft's and Frame.io's
permission model, assembled — see
[`handing-work-to-a-second-person.md`](handing-work-to-a-second-person.md) for those.

Against the six shapes above, it is **shape 2**: a rendered copy, which does not engage the
local-first promise at all.

## 6. Corrections kept visible

1. **The pass expected to find products narrowing their local-first claims when sharing shipped.
   They do not**, and the movement's own definition never required it (§1). The products with a
   real problem are the ones whose promise was end-to-end encryption.
2. **Obsidian Publish was first recorded here as publishing to the public web. That is wrong as
   a default** — its own page says private by default with optional password protection.
3. Whether Joplin's recipient can be on a free plan while the sender pays is a reading of the
   plan table, **not confirmed this pass**.

## 7. What could not be determined this pass

The peer-to-peer shape (row 5) has candidates and no confirmations. The sync-engine pricing
layer — Jazz, Liveblocks, PowerSync, Triplit, Instant — was not reached. Whether Standard Notes
declines to ship note sharing on encryption grounds is the single most instructive open item: it
would be a product choosing ideal 6 over ideal 4, explicitly.
