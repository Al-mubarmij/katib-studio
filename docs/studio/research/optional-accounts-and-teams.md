# Optional accounts and teams on top of a local-first tool

**Provenance:** Claude Sonnet 5 · subagent · 2026-09-17

**Index summary:** Every optional-account tool gates one named capability, never the software itself; MENA sign-in evidence turned out thinner than assumed and contradicts a phone-first default; and a Cloudflare-native library, not a paid vendor, fits the studio's own hosting best.

_Method note: read first — `research/INDEX.md` in full, `research/local-first-and-the-second-person.md`, `research/holding-someone-elses-unpublished-work.md`, `research/handing-work-to-a-second-person.md`, `reference/cloud-handoff-recommendation-2026-09-03.md`, `reference/deployment-and-potential-assessment-2026-08-23.md` §14, and `reference/assessment-research-2026-08-23/deployment-and-subscription-costs.md` (the older cost survey; its auth-provider prices are 25 days old at the time of this pass and are re-checked live in §8 rather than trusted). This pass fetched primary pages directly; each finding below states which. Findings written to disk as they landed, section by section._

## 1. Local-first and file-based tools that ship an optional account, and what it changes on the device

The corpus already has the commercial shape of Obsidian, Standard Notes and Joplin
(`local-first-and-the-second-person.md` §4). This pass asked the sharper question that entry
did not: at the exact moment a person signs in, or signs out, or deletes the account, what
happens to the files already sitting on their machine.

**Obsidian never actually requires "an account" for the app itself.** The vault is a folder of
Markdown files; nothing in the free app phones home. Sync is the one feature with a login, and
the corpus's own §4 table already carries the load-bearing fact: it is billed **per user**, and
the vault's files stay on disk whether or not Sync is ever turned on. This pass could not fetch a
page stating, in Obsidian's own words, what happens to a vault's existing notes the instant Sync
is switched on for it, or what happens on a lapsed subscription — `obsidian.md/help/sync` and
`obsidian.md/sync` were fetched but neither states it in the text this pass could extract.
**Not confirmed this pass**, flagged rather than guessed.

**Standard Notes draws the line explicitly, in its own help centre.** Fetched directly
2026-09-17: *"When using Standard Notes without an account, you'll need an alternative source of
encryption, since no password has been set"* — the app expects an account-derived key by default,
and offline use substitutes an **Application Passcode** instead
([standardnotes.com/help/59/can-i-use-standard-notes-totally-offline](https://standardnotes.com/help/59/can-i-use-standard-notes-totally-offline),
checked 2026-09-17). Two consequences the same page states outright: *"any data you create will
remain only on the local machine, and will not be synced"* without an account, and — the sharper
point — *"Paid features can also be used without an account"*, so Standard Notes does not gate
its paid editors behind sign-in the way its own marketing implies. **Confirmed first-hand.** What
this pass could not reach: the specific pages on what happens to notes the moment an account is
created after local-only use, and what happens on account deletion (`standardnotes.com/help/19`
and `/47` both 404'd at the URLs guessed this pass).

**Joplin's account boundary sits exactly on the sync target.** Fetched directly 2026-09-17: of
the seven sync targets the corpus's local-first entry already lists, **Joplin Cloud, Nextcloud,
S3, WebDAV, Dropbox and OneDrive each need a third-party account; the local filesystem target
needs none** ([joplinapp.org/help/apps/sync](https://joplinapp.org/help/apps/sync/), checked
2026-09-17). What is not stated in the fetched text, and is flagged **not confirmed this pass**:
the exact first-sync behaviour for notes that predate the sync target being turned on. General
Joplin practice (from the corpus's existing entry, not re-verified live) is a two-way merge by
note ID, not an overwrite, but this pass did not find the sentence that says so.

**Notion is the sharpest contrast: the account is not optional at all, even offline.** A search
pass over Notion's own help centre (`notion.com/help/use-pages-offline`, not fetched directly this
pass, so **search summary only**) surfaces that a person "*need[s] to sign into your Notion
account before going offline*"; offline is a cache of an authenticated session, not a mode that
exists without one. This is the inverse of every local-first product above: the account comes
first, and "offline" is what the account grants, not what precedes it.

## 2. Browser creative tools: draw first, sign in only to keep it in the cloud

**Excalidraw is guest-first by construction.** A general web search (not a direct fetch of
excalidraw.com's own copy this pass, so **search summary only**) states the drawing surface needs
no account at all, and that what is saved without one lives in the browser's own `localStorage` —
which means it is exactly as durable, and exactly as erasable by a cleared-data event, as any
other IndexedDB/localStorage app the corpus's `local-first-data-safety.md` already covers.
Creating an account is what buys Excalidraw+: a cloud workspace, unlimited scenes, and
collaboration history, layered on the same guest canvas rather than replacing it.

**tldraw ships the same shape at least twice over.** A tldraw multiplayer room
(`tldraw.com/r`) is created and shared with **no login at all** — collaboration itself does not
require an account, only a link, which is the opposite of what a designer might assume ("real-time
collaboration" reads as an accounts feature in most other categories). Separately, **tldraw
offline** is a distinct product: *"no account and no server"*, running entirely on-device
(both points from a search pass over tldraw.dev and offline.tldraw.com; **search summary only**,
not fetched directly).

**Figma is the outlier that proves the pattern by refusing it.** Figma requires an account to open
the app at all — there is no anonymous canvas — which puts it in the same camp as Notion rather
than Excalidraw or tldraw. Its optional axis is not "sign in or not" but "which seat": a **View**
seat is free and unlimited on a team, a **Full/Dev/Collab** seat is the one that is billed
(`help.figma.com`, checked 2026-09-17 via direct fetch of the Team permissions page — **confirmed
first-hand** for the seat/permission split, though the page did not state what happens to a
removed member's files, flagged below in §4).

## 3. What a note tool's "optional account" is actually optional about

Laying §1 and §2 side by side, the axis that recurs is not "local vs. cloud" but **which single
feature the account unlocks**, and it is different for every product:

| Product | The account is required for… | Everything else works without it |
|---|---|---|
| Obsidian | nothing in the base app; Sync and Publish are the only gated features | yes — the whole editor, plugins, and local vault |
| Standard Notes | the app's own end-to-end-encryption key; substituted by an Application Passcode offline | yes, including paid editors, per its own help page |
| Joplin | six of seven sync targets; the seventh (local filesystem) needs none | yes — full editing, search, plugins |
| Excalidraw | a persistent cloud workspace (Excalidraw+) | yes — drawing, export, live collaboration by link |
| tldraw | nothing for a shared room; a separate "computer"/cloud product has its own account | yes — multiplayer by link, and a fully offline build |
| Notion | everything, including the offline cache itself | no — there is no accountless mode |
| Figma | opening the app at all | no — but a **View** seat, once granted by someone with an account, is itself free forever |

**The pattern a designer should not miss:** in every product that treats the account as optional,
the account is scoped to one named capability (a server, a workspace, a persistent identity for
collaborators to see), never to "using the software." The two products that make the account
load-bearing for everything (Notion, Figma) are also the two with no local file the user can point
to and call their own — the account is not additive there, it is constitutive of what the document
even is.

## 4. A team on top of personal accounts: who owns it, what roles exist, what happens when someone leaves

Every product checked models a shared space the same two-layer way: an **individual account**
first, then a **workspace/team object** that account can own or belong to. The differences are in
the roles inside that object and in what happens when a member's account leaves it.

**Notion.** Fetched directly 2026-09-17
([notion.com/help/transfer-content-deprovisioned-user](https://www.notion.com/help/transfer-content-deprovisioned-user)):
*"When a user is deleted, deprovisioned, or leaves a workspace, they may leave behind private page
content."* That content does not vanish and does not automatically pass to anyone — an Enterprise
workspace owner can reassign it to a current member, but **only within 30 days**, and **only if it
was never shared**: *"Content shared with a current workspace member will not be transferrable"*
(it presumably stays visible to whoever it was shared with, but continues under the departed
member's name — the page does not say). **Confirmed first-hand** for the quoted sentences; the
Enterprise-only scope and the 30-day/never-shared limits are the two things a designer must not
generalise past what was actually read.

**Figma.** Fetched directly 2026-09-17 (`help.figma.com`, Team permissions): the Starter and
Professional plans carry three roles — **full members**, **limited-access members**, and
**admins** — where admins alone can *"manage any team settings... and... remove members or
transfer ownership."* **What was not stated on the fetched page, and is flagged rather than
guessed:** what happens to a file a removed member created. Figma's separate free-View-seat
mechanism (§2) means a person can lose their edit seat without losing team membership at all,
which is a third state ("still here, can only look") that Notion and GitHub do not appear to have
a direct equivalent for.

**GitHub organizations.** Fetched directly 2026-09-17
([docs.github.com, Roles in an organization](https://docs.github.com/en/organizations/managing-peoples-access-to-your-organization-with-roles/roles-in-an-organization)):
a wider role set than either of the above — **Owner** (*"complete administrative access"*),
**Member** (the *"default, non-administrative role"*), plus **Billing manager**, **Security
manager**, **Moderator**, and **GitHub App manager**, each scoped to one function rather than a
general seniority ladder. **Confirmed first-hand** for every quoted role definition. The page
fetched did not state what happens to a repository when its sole owner leaves the organization or
when a member is removed — **not confirmed this pass**, and worth a direct look before any design
decision leans on it, because it is exactly the "member leaves" question the brief asked.

**The structural fact underneath all three, stated plainly:** ownership is a property of the
**workspace object**, transferred by changing another account's role to Owner/Admin — it is a
setting, not a ceremony — while a **member's own content** is the harder case every product
handles differently and none handles generously. Notion's 30-day Enterprise-only recovery window
is the most specific rule found this pass; nothing found states a shorter or more generous rule
anywhere else.

**Obsidian's shared vault is the one product in this pass with no role system at all** — the
corpus's existing entry already carries this verbatim (*"Fine-grained permissions are not
supported yet. All collaborators receive the same permissions as the vault owner"*), and it is the
right comparison point: local-first collaboration tools have not yet built the role layer that
every server-authoritative product treats as basic.

## 5. Who pays and who is free — extending the corpus's own table

`local-first-and-the-second-person.md` §4 already states the rule for Obsidian, Standard Notes and
Joplin: **the paywall sits on the network boundary or on polish, never on writing.** Every product
this pass adds sits on the same rule, with one refinement each product supplies.

- **Figma** prices by *what a seat can do*, not by feature depth: a View seat is free and
  unlimited, forever, regardless of team size; only Full/Dev/Collab seats are billed. This is a
  finer cut than Obsidian's per-user Sync price, because within one team, most members can be free
  and a handful paid, simultaneously, by role rather than by plan.
- **Excalidraw** free tier is, per its own positioning found this pass, feature-complete for a
  solo drawer — Excalidraw+ sells the *durable, shared* layer (cloud storage, unlimited scenes,
  presentations), which is the same shape as Standard Notes selling the editing surface and Joplin
  selling the hosting: **the thing sold is never the marks on the page.**
- **GitHub** is the sharpest existing precedent for what this studio would become if it grew an
  organization layer: individual accounts are free without limit, and billing attaches to the
  **organization**, not to any one person's use of git itself — a person can be a member of an
  organization and pay nothing personally.

**No product found this pass sells "having a team" as a distinct line item separate from seats or
storage** — which matches the local-first entry's existing finding that nobody sells "sharing" as
its own product (§4 there). A team is always priced as more of something already metered (seats,
rooms, storage), never as its own SKU.

## 6. Signing in, in the Middle East and North Africa: what the evidence actually shows, and how thin it is

This is the question this pass could ground least well. No first-party regional report on sign-in
*method preference* (phone vs. email vs. social) was found and fetched directly — the closest
things located were aggregator and secondary-source summaries, marked below.

**What was confirmed first-hand, from the sign-up flow of two MENA-headquartered consumer
platforms:**

- **noon** (fetched directly 2026-09-17,
  [help.noon.com/portal/en/kb/articles/how-can-i-create-a-noon-account](https://help.noon.com/portal/en/kb/articles/how-can-i-create-a-noon-account)):
  account creation is **email-first** — *"Click Sign Up, enter your email address... Enter the
  one-time password delivered to your email"* — with phone number not named as a requirement on
  the fetched page. This is worth stating because it **corrects an assumption this pass started
  with**: that phone-number sign-in is the regional default everywhere. It plainly is not, at
  least not for this platform's primary flow.
- **Careem** (found via search, not a direct fetch — the help centre returned HTTP 403 to this
  pass's fetch attempts, so **search summary only**): sign-up asks for **both** an email address
  and a phone number, with the phone number verified by an SMS one-time code, and — the detail
  worth carrying — the support flow for a missed SMS code explicitly offers **WhatsApp** as a
  faster alternative delivery channel, before a phone call. That WhatsApp is treated as a normal,
  named fallback for a verification code (not an edge case) is itself a small piece of evidence
  about which channel is trusted and reachable in this market.

**What is real but does not, on its own, answer the sign-in-method question:** GSMA's own mobile
economy research states MENA mobile internet subscribers as **308 million**, with about *"67% of
users accessing the internet via 4G"* and **33% of smartphones used to access mobile internet in
the region still only 3G-capable**
([gsma.com, The Mobile Economy Middle East and North Africa 2025](https://www.gsma.com/solutions-and-impact/connectivity-for-good/mobile-economy/mena/),
**search summary only** — the figures came through a search pass, not a direct fetch of the GSMA
page's own text this session). Separately, mobile's own share of web traffic is cited in the
70s-percent range for the UAE and Saudi Arabia specifically (a secondary source, Damian Radcliffe's
own MENA social-media tracking, **search summary only**). **Mobile-first is well evidenced. A
specific preference for phone-number identity over email, as a sign-in method rather than a device
fact, is not** — the one piece of concrete first-party evidence found (noon) points the other way.

**The regulatory context that is real and does bear on it:** the UAE Central Bank's own directive
requires financial institutions to retire **SMS and email OTP** as an authentication factor by 31
March 2026, in favour of biometrics and in-app soft tokens — found via search of secondary
regulatory-news coverage, **search summary only**, not the Central Bank's own text. If accurate,
it means the region's own regulator is moving *away from* the OTP mechanism most consumer sign-up
flows (including noon's and Careem's, above) currently use, at least for banking. Whether that
pressure reaches consumer apps outside finance is **not confirmed this pass**.

**What a designer should not miss from this section specifically: the evidence for a MENA sign-in
convention is much weaker than the evidence for anything else in this file, and the one strong
first-party data point (noon) contradicts the received assumption that phone-first is the regional
default.** Treat any product decision here as needing its own direct look at named MENA apps'
actual sign-up screens, not as settled by this pass.

## 7. What it takes to run sign-in for a small product, re-checked live, plus what actually runs on Cloudflare

The repo's own `reference/assessment-research-2026-08-23/deployment-and-subscription-costs.md`
§2a already surveyed Clerk, Auth0, Supabase Auth, Firebase Auth and WorkOS, dated 2026-08-23 — 25
days old at the time of this pass. Every hosted-service figure below was re-fetched live rather
than trusted, because prices move and the brief asked for a verbatim quote with today's date.

**None of the five hosted services' headline free-tier numbers had moved in 25 days**, with one
correction: the older survey recorded Auth0's free tier as *"7,500–25,000 MAU depending on
source/plan (figures conflict)"*; fetched directly today, `auth0.com/pricing` states plainly
*"Up to 25,000 monthly active users"* on the Free plan with *"No credit card needed to sign up"* —
the conflict the older pass flagged is resolved, at 25,000.

| Service | Free tier, verbatim | Beyond it | Source, checked 2026-09-17 |
|---|---|---|---|
| Clerk | *"50,000 MRU (monthly retained user) limit per app"* | *"50,001 – 100,000 \| $0.02/mo each"*, stepping down to $0.012 at 10M+ | [clerk.com/pricing](https://clerk.com/pricing) — confirmed first-hand |
| Supabase Auth | *"50,000 monthly active users"* (Free); *"100,000 monthly active users"* on Pro ($25/mo base) | *"$0.00325 per MAU"* past the Pro included amount | [supabase.com/pricing](https://supabase.com/pricing) — confirmed first-hand |
| Firebase Auth | *"50K MAUs"* at no cost on both Spark and Blaze | Google Cloud Identity Platform's own rate card, linked but not itself fetched | [firebase.google.com/pricing](https://firebase.google.com/pricing) — confirmed first-hand |
| WorkOS AuthKit | *"First 1M MAUs"* free | *"$2,500/mo"* per additional 1M MAU | [workos.com/pricing](https://workos.com/pricing) — confirmed first-hand |
| Auth0 | *"Up to 25,000 monthly active users"*, no card required | Essentials *"from $35/month"*, Professional *"from $240/month"* | [auth0.com/pricing](https://auth0.com/pricing) — confirmed first-hand |

**At this studio's realistic scale (hundreds to low thousands of writers, not tens of thousands),
every one of these five is free.** The finding the older survey already reached still holds and is
now re-verified rather than assumed.

**Self-run options split on one axis that matters specifically because this studio deploys on
Cloudflare Workers: does the software need its own persistent server, or does it run inside a
Worker?**

- **Keycloak** — Apache 2.0, no licence cost at any scale, per a search pass over its own
  positioning (**search summary only**, not fetched from keycloak.org directly this pass). It is a
  Java server process; it needs a VM or container to live on, which Cloudflare Workers does not
  provide. Running it means paying for compute somewhere else, not on Cloudflare.
- **Ory Kratos** — open source under Apache 2.0 and free to self-host "at any scale" per its own
  GitHub project description (a Go binary, same shape as Keycloak: it needs a server, not a
  Worker). Ory's own managed cloud was found priced from roughly $18–29/month upward at low usage
  (**search summary only**, several aggregator figures did not agree closely enough to quote one
  verbatim with confidence).
- **SuperTokens** — its own site states the open-source core is free to self-host *"at any
  scale"* (**search summary only**, via search rather than a direct fetch of supertokens.com this
  pass); its managed cloud is priced by MAU, *"free under 5,000 MAUs"* per the same search pass.
  Also a persistent-server model, not Workers-native.
- **Better Auth**, and the smaller **Cloudflare Auth** project, are the one family found this pass
  that is **actually Cloudflare-native**: both are TypeScript libraries built to run inside a
  Cloudflare Worker, backed by **D1** for storage, with no separate server process at all — the
  same shape the repo's own `reference/cloud-handoff-recommendation-2026-09-03.md` §4.1 already
  chose for the hand-off link's own state (Worker + D1, explicitly not KV, because KV's eventual
  consistency makes a revoke unreliable — that reasoning applies just as directly to a session
  table). This pass read project descriptions on GitHub and Better Auth's own site via search,
  **search summary only**, but the architectural fact (Workers + D1, no server) is exactly the
  shape the studio already committed to for its hand-off feature, which makes it the natural
  candidate to re-use rather than introduce a second pattern.
- **Cloudflare Access** (Zero Trust) is a different kind of option: not a library the studio would
  run, but Cloudflare's own hosted identity gate in front of a Worker. A search pass (**search
  summary only** — a direct fetch of `cloudflare.com/plans/zero-trust-services/` returned a page
  whose pricing table this pass could not extract as text) states a **free tier up to 50 users**,
  then **$7/user/month** pay-as-you-go. Fifty free identities is far more than this studio's team
  feature needs at launch, and the corpus's own `cloud-handoff-recommendation-2026-09-03.md` §4.2
  already recorded Access's real limit for the hand-off case: it authenticates a **named person**,
  which is the wrong shape for an anonymous review link but is exactly the right shape for a
  studio's own logged-in team members.

**The honest ranking this pass supports:** a hosted service (Clerk, Supabase Auth, WorkOS) costs
nothing at this studio's scale and is the least engineering; Cloudflare Access costs nothing for
up to 50 people and needs no library at all, only Cloudflare's own dashboard, but authenticates
people rather than modelling application-level roles; Better Auth or the smaller Cloudflare Auth
project is the only path that stays inside Cloudflare Workers + D1 end to end with no third-party
vendor, at the cost of the studio owning the authentication code itself. None of the three is
free of engineering time; the difference is where the time goes.

## 8. New duties accounts create, beyond what the corpus already records

`holding-someone-elses-unpublished-work.md` already carries the duties that exist the moment a
link is served to a second person: breach notification, a processing register, encryption,
erasure, cross-border transfer. Every one of those still applies once a person authenticates
rather than only reads a link — none of it goes away. What follows is what an *account*
specifically adds on top, not previously in the record.

- **A password, if the studio ever stores one, has a published federal standard, and it forbids
  the intuitive-seeming rules.** NIST SP 800-63B, fetched directly 2026-09-17
  ([pages.nist.gov/800-63-4/sp800-63b.html](https://pages.nist.gov/800-63-4/sp800-63b.html)):
  *"Other composition requirements for passwords SHALL NOT be imposed"* (no forced mixes of
  cases/digits/symbols), *"Verifiers and CSPs SHALL NOT require subscribers to change passwords
  periodically"* except on evidence of compromise, a minimum length of *"at least 64 characters"*
  supported, and stored passwords *"SHALL be salted and hashed"* with a salt *"at least 32 bits in
  length."* **Confirmed first-hand.** The practical reading for a small product: the received
  wisdom of expiry timers and character-class rules is not merely unnecessary, it is what the
  standard says not to build — which is a duty in the sense that a security review will measure
  the studio against this document specifically, not against intuition.
- **A social sign-in button is also a consent grant, and that grant has its own named attack.**
  "Consent phishing" or "illicit consent grant phishing" is an OAuth-specific fraud where a
  malicious app requests real permission scopes from a real identity provider and a person
  approves it, bypassing any password and any MFA the account otherwise has (found via search of
  Google Workspace's own blog and WorkOS's engineering blog; **search summary only**, not fetched
  directly this pass). The duty this adds beyond anything in the existing corpus: **whichever
  scopes the studio ever requests from a Google/Apple/GitHub sign-in button become a named,
  monitored surface**, and the mitigation the sources describe is administrative (limiting what
  scopes a consent screen can request) rather than something the studio's own code can fully
  close.
- **An account moves the "who is a child" question from theoretical to live.** With no account, a
  studio has no birth date, no persistent identity, and arguably no practical way to know a writer
  is under the relevant age. The moment sign-up exists, GDPR Art. 8's digital age of consent
  becomes a real design question — a search pass over `gdpr-info.eu`'s own Article 8 text (already
  used and cited by `holding-someone-elses-unpublished-work.md` for other articles, so treated as
  the same class of source, but not re-fetched this pass, so **search summary only** for this
  specific article) states the default age as **16**, with member states free to lower it to **13
  at the least**, and secondary reporting states the EU-wide split as roughly ten jurisdictions at
  16, nine at 13, the remainder at 14 or 15. **This is a duty that literally does not exist for a
  tool with no accounts**, because there is nothing to attach an age to.
- **Where the account data itself sits becomes a live question, distinct from where the hosting
  already sits.** The existing corpus duty (UAE PDPL Arts. 22–23, GDPR Chapter V) already covers
  cross-border transfer for the CDN. A hosted identity vendor is a second, separate data location
  question: Auth0 was found, via search, to offer an EU deployment region in Frankfurt; Clerk was
  found to rely on Data Privacy Framework certification rather than an EU region; WorkOS's public
  documentation was not found to state a region option at all (all **search summary only**, not
  confirmed by a direct fetch of any vendor's own compliance page this pass). **The point worth
  carrying regardless of which vendor: "the CDN's region is fine" is not the same finding as "the
  identity vendor's region is fine," and this pass could not confirm either claim for any specific
  vendor to the standard the rest of this file holds itself to.**

## Found along the way

- **Figma's billing/permission split (§2, §5) is a cleaner model for "a role that costs nothing"
  than anything the corpus's local-first entry already names.** Obsidian charges per person who
  wants Sync at all; Figma charges only the roles that need to *do* something. If the studio ever
  prices a team, this is the more relevant precedent than Obsidian Sync's flat per-seat fee.
- **Notion's 30-day content-recovery window (§4) is the only concrete number found this pass for
  "what happens to a departed member's private work,"** and it is worth remembering that it is an
  Enterprise-only feature — the free and personal tiers were not found to offer any recovery path
  at all, meaning a departed member's un-shared private pages are, on the evidence found, simply
  gone for everyone else.
- **The UAE Central Bank's OTP phase-out (§6)** is dated to finance specifically but is a strong
  directional signal: whatever the studio picks as a sign-in mechanism today may need a second
  factor sooner than a comparable Europe- or US-only product would.
- **`better-auth-cloudflare` and `cloudflare-auth` (§7) are exactly the shape of the studio's own
  existing hand-off architecture** (Worker + D1, no KV, no separate server) — this is a genuine
  reuse opportunity the corpus's `cloud-handoff-recommendation-2026-09-03.md` did not have reason
  to name because it was written before "accounts" was an open question.

## Corrections kept visible

1. **This pass began assuming phone-number sign-in is the Middle East and North Africa default.**
   The one piece of first-party evidence fetched directly (noon's own help centre) shows an
   email-first flow instead. The pass's own starting assumption was wrong, and §6 states the
   correction rather than quietly adopting the new belief as if it had always been the finding.
2. **The repo's own older cost survey recorded Auth0's free tier as an unresolved range,
   "7,500–25,000 MAU depending on source/plan (figures conflict)."** Fetched live this pass,
   Auth0's own pricing page states a single number, 25,000, with no conflict. The record is
   updated here rather than left standing as an open conflict.
3. **This pass expected self-hosted identity servers (Keycloak, Ory, SuperTokens) to be live
   options for "what can run on Cloudflare's platform."** None of the three can run inside a
   Cloudflare Worker; all three need a persistent server process elsewhere. Only the
   Workers-native libraries (Better Auth, Cloudflare Auth) actually satisfy that specific
   constraint. Stated in §7 rather than left as an implied equivalence.

## What could not be determined this pass

- What Obsidian's own help pages state, in Obsidian's own words, about a vault's existing notes at
  the exact moment Sync is switched on, or about local access after a lapsed subscription — both
  pages fetched did not contain the text this pass needed, and no better URL was tried before time
  ran out.
- Standard Notes' own stated behaviour for account deletion and for the moment an account is added
  to a previously local-only install — the two guessed help-article URLs both 404'd.
- Joplin's own stated first-sync merge behaviour for pre-existing local notes — the fetched page
  did not contain it.
- What happens to a Figma file or a GitHub repository when its sole creator/owner is removed from
  the team or organization — neither fetched help page stated it, and this is precisely the
  "member leaves" question the brief named.
- Any first-party, fetched (not search-summarised) MENA regional report on sign-in method
  preference. Every MENA-specific claim in §6 beyond the noon and Careem sign-up flows themselves
  is search-summary-only.
- Verbatim current pricing for Cloudflare Access/Zero Trust, Ory Network, and SuperTokens Cloud —
  each was found only through search-result aggregation, with the aggregators not agreeing closely
  enough on some figures to quote one with confidence.
- GDPR Art. 8's own text, fetched directly rather than through a search summary, for this specific
  pass (it is fetched and cited elsewhere in the corpus for other articles, but was not re-fetched
  today).
- Whether Google Workspace's or Microsoft's own published guidance states a concrete mitigation
  for consent phishing that a product the size of this studio could realistically implement, as
  opposed to an enterprise admin console setting that presumes an org the studio does not have.

## Noticed but not asked

- **The studio's own `docs/studio/product/CHARTER.md` and `NOW.md` §1 ("the work stays on the
  writer's own machine") were not re-opened by this pass** — per this brief's own scope, this is a
  discovery pass whose findings feed a plan written elsewhere, and per `cloud-handoff-recommendation-2026-09-03.md`
  §3, `NOW.md` §1 is owner-authored text a session does not edit. Worth flagging anyway: every
  section above assumes accounts would be optional and local-only would keep working, per the
  brief's own framing, and nothing found this pass argues against that framing.
- **This pass could not confirm any product, anywhere, that lets a person sign in and have their
  pre-existing local, unsynced work silently and automatically become the account's canonical
  copy without an explicit action.** Every mechanism found (Obsidian Sync's initial upload,
  Standard Notes' account-key re-encryption, Notion's cache-then-authenticate model) involves an
  explicit step of some kind. If true generally, it is a meaningful design constraint: "sign in"
  and "upload my existing work" are conventionally two separate gestures, never one.
- **Two of the six web pages this pass most wanted — Obsidian's own account/Sync mechanics and
  Standard Notes' account-deletion page — were the two that could not be reached.** Both are
  exactly the pages a next pass should retry with corrected URLs (Standard Notes' help-article
  numbering appears to have changed since the corpus's existing 2026-09-03 entries were written;
  the guessed article numbers 19 and 47 now resolve to different topics or 404).
- **This studio already has, in its own committed architecture, the one piece other products lack
  (§4): a role model is exactly what Obsidian's shared vault admits it does not have, and exactly
  what every server-authoritative product in this pass treats as basic.** Whatever the studio
  builds for teams starts from a stronger position than the local-first category's own current
  ceiling.
