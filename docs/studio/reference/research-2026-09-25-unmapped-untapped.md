# The unmapped and the untapped — findings

**Provenance:** Fable 5.1 · subagent · 2026-09-25

Brief: `unmapped-untapped-brief-2026-09-25.md` (same folder). Read-only on the repository; nothing edited, no browser, no dev server. Every file path is under `/Users/monzirbashir/Downloads/deewan-local/` unless it is a web address. Web pages were fetched by address on 2026-09-25 after `docs/studio/research/INDEX.md` was read; where the corpus already held the fact, the file on disk is cited instead.

## Method log

1. Read: CLAUDE.md, the brief, NOW.md, roadmap.md, FEATURE-REGISTER.md, reference/improvement-plan-2026-09-25.md, research/INDEX.md, open-questions A and B, ADR 0236, 0237, 0235, 0112, 0128, 0210 (lens lines), HANDOFF.md, LOG.md tail, the limits and consequences sections of ADRs 0220 to 0234, `ls decisions/ reference/ research/ reference/patterns/`.
2. Read: apps/share/wrangler.jsonc, src/index.ts, email.ts, auth.ts, pagesRoutes.ts, pagesCore.ts (head), pageBanner.ts, pageSecurityHeaders.ts (CSP lines), projectRoom.ts (history lines), projectRoomStore.ts (tables), sharingRoutes.ts (limits), projectsStore.ts:388; apps/web wrangler.jsonc, public/.well-known/security.txt, robots.txt, src/pages/en/privacy.astro, terms.astro; apps/studio: AppShell.tsx:118-129, commands.ts:2796, StudioProvider.tsx:3114-3160, LibraryPage.tsx:327-330, AccountCorner.tsx:150-185, accountClient.ts:199-204, EmailCodeStep.tsx:151-152, AboutWindow.tsx, ktbArchive.ts:72, helpContent.ts; packages/packs/src/formats.ts:292,498,1430,1581; packages/core/src/handoffPage.ts:40-52; Better Auth 1.7.5's email-otp plugin in node_modules (rate limits, verification values).
3. Read: research/sign-in-on-cloudflare.md, running-live-shared-editing.md, the heads of creator-vocabulary-video-promise.md and sign-in-behaviour-in-real-products.md, optional-accounts-and-teams.md:324-336; reference/readers-link-brief-l-2-2026-09-23.md; reference/patterns/account-menu.md and sign-in-with-an-emailed-code.md (grep).
4. Grep sweeps over docs/studio and apps, the terms listed under each finding.
5. Two fan-out agents (both Sonnet 5): (a) untapped code in packages/core, packages/packs, apps/studio; (b) a topic index of the eight 2026-09-25 reports, the unbuilt inventory, the deployment assessment, the four podcast groundings, the shared-projects audit and grounding, the L-2 brief and the website gaps. Their reports were read whole; every claim used below was re-checked by a grep or a read named beside it.
6. Fetched by address, 2026-09-25: Cloudflare Workers Logs, D1 Time Travel, Wrangler environments, the Cloudflare notification list; Google Drive sharing limits, Google Docs "Report a violation", Google account recovery; MDN `KeyboardEvent.key`; VS Code keybindings (keyboard layouts). Not reachable: Notion's sign-in troubleshooting (404) and Notion's terms (a page with no text), both recorded as not fetched.

## What the plans already hold, met on the way and left alone

These looked like findings and are not, because a record holds them: the site's WCAG 2.2 criteria, print styles, browser statement and accessibility statement (reference/website-completeness-gaps-2026-08-30.md §2, §15, §16, extra); the whole-library backup (reference/unbuilt-inventory-2026-08-29.md §12); the About window's missing version line (research-2026-09-25-surface-audit.md row 82); a phone tap on an invite link meeting the wall (row 46); the removal emails (row 52); the sign-in email's "if you did not ask for this" line (row 128); the localStorage quota (inefficiency audit, finding 2); ClipsTab and Binder as dead code (surface audit rows 100, 101); the "clear local data" hatch (A16, ruled no); the reader's link's own privacy paragraph "when it ships" (ADR 0235 T1-2); Google's 100-user cap (ADR 0236 S-11); the Arabic UI chrome (L10); the Arabic strings' native read (A12); Safari's seven-day eviction (ADR 0111 to 0113); the offline copy on disk (ADR 0236 S-12); the podcast type's own instruments (ADR 0238, being designed).

---

## A. The running service

### RS-1 · unmapped · Nobody is told when the server fails
- **What is missing.** No logging is switched on in the config, no alert, no error reporting, no uptime check, no status page. After a deploy two smoke scripts run once by hand (`apps/share/wrangler.jsonc` lines 8-10). A Durable Object that throws on every change, a D1 that refuses writes, or an email service that stops sending is found only when a writer emails hello@.
- **Evidence.** `apps/share/wrangler.jsonc`, the root `wrangler.jsonc` and `apps/web/wrangler.jsonc` have no `observability` key and no tail consumer. Grep `observability|sentry|logpush|tail worker|uptime|status page|alerting` over `docs/studio`, `apps/share/src` and the three wrangler files: only STUDIO-IDEA-ATLAS rows and a licensing note. ADR 0128: "this studio has neither a reporting service nor a public issue tracker for writers". `/health` exists (`apps/share/src/index.ts:175`) and nothing polls it.
- **Why it matters.** The server now holds other people's writing (ADR 0236 §2). A fault that loses changes is invisible until someone notices.
- **Mature handling.** Cloudflare Workers Logs: `"observability": { "enabled": true }` in the wrangler file; retention "3 Days" on Free, "7 Days" on Paid; the page says new Workers get the setting by default, and it does not mention alerts (developers.cloudflare.com/workers/observability/logs/workers-logs/, read 2026-09-25). Cloudflare's own notification list has no entry for Workers, Durable Objects, D1, R2 or Email (developers.cloudflare.com/notifications/notification-available/, read 2026-09-25), so an alert needs an outside check on `/health`. Liveblocks publishes a subscribable status page (research/running-live-shared-editing.md §7).
- **Seriousness.** Loses work; weakens trust.
- **Where it sits.** A unit in T1 before S-11's walk, or road-0b's L-4 "runbook" widened from the breach to the whole service.

### RS-2 · unmapped · No backup or tested restore of the server's data
- **What is missing.** D1 holds accounts, members, invitations and notification choices; R2 holds every history snapshot and every reader's page; each project's Durable Object holds the live documents. No record names a backup of any of them, and no restore has been rehearsed.
- **Evidence.** Grep `time travel|d1 export|point-in-time|tested restore|disaster` over `docs/studio` and `apps/share`: one code comment, `apps/share/src/projectRoom.ts:108`, on the object storage's 30-day recovery. ADR 0236 stated limits: whether that recovery keeps a deleted project recoverable "is not confirmed". reference/shared-projects-grounding-2026-09-23.md C4 records the object storage's recovery window and C5 puts snapshots in R2 as "a separate, crash-unsafe write"; neither plans a backup.
- **Mature handling.** D1 Time Travel restores "to any minute within the last 30 days" on Paid, "7 days" on Free, with `wrangler d1 time-travel restore YOUR_DATABASE --timestamp=UNIX_TIMESTAMP`, and a separate guide exports a D1 database to R2 through Workflows; the page says nothing about rehearsing a restore (developers.cloudflare.com/d1/reference/time-travel/, read 2026-09-25). R2 has no point-in-time recovery on either page read.
- **Seriousness.** Loses work.
- **Where it sits.** The same runbook unit as RS-1; a rehearsed restore of one shared project belongs in S-11's stop line.

### RS-3 · unmapped · No quota per account; the invitation email is an open relay; history grows without a cap
- **What is missing.** A signed-in person may create any number of shared projects and send any number of invitations, 50 addresses and a 2,000-character note per call, from `no-reply@katibstudio.com`, with no cap per hour or per person. A project writes a history snapshot of every changed document to R2 ten minutes after any change and keeps every one "as long as the project exists"; nothing caps the count or the bytes.
- **Evidence.** `apps/share/src/sharingRoutes.ts:86` `MAX_ADDRESSES_PER_SEND = 50`, `:89` `MAX_NOTE_LENGTH = 2000`, `:603` sends with `Promise.allSettled` (a failed send is not reported); grep `quota|per account|projects per|storage cap` over ADR 0234 to 0236, the grounding and running-live-shared-editing.md: only the object-class count and the email quota. `apps/share/src/auth.ts:168` rate limits cover `/api/auth/*` only. `apps/share/src/projectRoom.ts:100` `HISTORY_EVERY_MS = 10 min`, `:1006` `writeHistory`; ADR 0236 S-7 "the history kept as long as the project exists". The grounding's C7 asked for a cap on the step log (done) and said nothing of snapshots or of counts per account. Email Service: 3,000 emails a month included, $0.35 a thousand after (research/sign-in-on-cloudflare.md §3); Durable Object storage $0.20 a GB-month (research/running-live-shared-editing.md §2).
- **Why it matters.** Open sign-in (ADR 0236 §5) plus no cap is a bill anyone can run up and a spam path under the studio's domain, which is what gets a sending domain blocked. The terms say "Do not use the studio to send spam" and nothing enforces it.
- **Mature handling.** Google Drive caps a file at "up to 600 individual email addresses" (support.google.com/drive/answer/2494822, read 2026-09-25); Better Auth's organisation plugin caps members and pending invitations at 100 each, both configurable (research/sign-in-on-cloudflare.md §1); Notion keeps version history 30 days on its free plan (reference/shared-projects-grounding-2026-09-23.md A7).
- **Seriousness.** Loses money; weakens trust.
- **Where it sits.** A T1 unit beside S-12 (one project on the server), with the numbers on the terms page.

### RS-4 · unmapped, part of it a stated limit · Nothing is ever deleted on the accounts side
- **What is missing.** Expired sign-in codes, expired sessions and rate-limit rows are never purged; a pending invitation to an address that never joins stands forever; a deleted person's user id stays in every project's change log. No retention period is written anywhere, so the privacy page cannot state one.
- **Evidence.** `apps/share/src/index.ts:238-241` the daily `scheduled()` purges pages only; `apps/share/src/projectsStore.ts:388` `PENDING_STANDS_UNTIL = Number.MAX_SAFE_INTEGER`; `apps/share/src/projectRoomStore.ts:97-107` the `change` and `first_change` tables key on `user_id`; grep `deleted|unknown user` in projectRoom.ts and historyRoutes.ts finds no handling. ADR 0236 stated limits name the purge as "not confirmed"; no row plans it.
- **Mature handling.** GDPR Art. 5(1)(e): "no numeric default exists; the studio must state and justify its own period" (research/sign-in-on-cloudflare.md §5); Better Auth's invitations expire after 48 hours by default (same entry, §1).
- **Seriousness.** Weakens trust.
- **Where it sits.** S-15 (emails and notifications) or the runbook unit; one sentence each on the privacy page.

### RS-5 · unmapped · No way back into an account when the email address is lost
- **What is missing.** Sign-in is a code to the address or Google on the same address; changing the address needs a live session (`apps/share/src/auth.ts:110-115`). A person whose mailbox is gone loses the account and every shared project they own, and nothing says what the studio does when they write in. There is also no list of signed-in devices and no "sign out everywhere".
- **Evidence.** Grep `account recovery|recovery email|lost access|backup code` over `docs/studio`, `apps/studio/src`, `apps/share/src`: only the 360 folder's social-account setup. Grep `other devices|all devices|revokeOtherSessions|sign out everywhere` over the account pages, apps/share and reference/patterns: nothing. Better Auth ships `revokeOtherSessions()` (research/sign-in-on-cloudflare.md §1) and the studio does not call it.
- **Mature handling.** Google's recovery asks "some questions to confirm it's your account" and uses a recovery phone and a recovery email; failing that, "you can create a new Google Account" (support.google.com/accounts/answer/7682439, read 2026-09-25). Google's account menu offers "Sign out of all accounts" (reference/patterns/account-menu.md row 8). Notion's troubleshooting page was not reachable (404).
- **Seriousness.** Blocks a writer; loses the projects they own.
- **Where it sits.** An A row first (what hello@ does with such a request, and whether the owner transfers ownership by hand), then a row in the account-settings pattern record for "Sign out of all devices".

### RS-6 · unmapped · Anyone can host a page on share.katibstudio.com with no account, and nobody can report one
- **What is missing.** `POST /api/pages` creates a served page with no sign-in. The only guards are the `Origin` header, which any non-browser client sets at will, and 20 pages an hour per IP. The page's banner reads "Sent from Katib Studio, for …". The CSP forbids forms and scripts, so text and links are what an abuser gets, under the studio's name. The served page carries no way to report it.
- **Evidence.** `apps/share/src/pagesRoutes.ts:139-148` (no session check), `:73-92` (origin list only); `apps/share/src/pagesCore.ts` `RATE_LIMIT_CREATIONS_PER_HOUR = 20`; `apps/share/src/pageSecurityHeaders.ts:16-23` (`form-action 'none'`, `script-src 'nonce-…'`); `apps/share/src/pageBanner.ts:38-50`. ADR 0235 §1: "No accounts"; the L-2 brief (reference/readers-link-brief-l-2-2026-09-23.md) keeps that; grep `abuse|report|phish|spam|takedown|sign-in|account` in reference/readers-link-grounding-2026-09-17.md: no line on any of them. ADR 0236 brought accounts after L-1 shipped; nothing revisits L-1 under them.
- **Mature handling.** Google Docs: on a file, "Help" then "Send feedback" then "Report an issue"; "Reports don't guarantee removal of the file" (support.google.com/docs/answer/2463296, read 2026-09-25). In Docs, Figma and Notion a shared page is made by a signed-in person (research/team-sharing-in-docs-figma-notion.md).
- **Seriousness.** Weakens trust; can cost the domain its reputation.
- **Where it sits.** L-2 (the studio side is unbuilt, so asking for a session there is cheap now) and L-4's runbook (a takedown step).

### RS-7 · unmapped and untapped · The privacy and terms pages lack what the corpus's own checklist and the precedents' pages carry
- **What is missing.** The privacy page states no retention period, no legal basis, no complaint route, no cross-border transfer (Cloudflare is global), and names Google nowhere as a processor for sign-in. The terms state no minimum age, no governing law, no way the studio tells people of changes, no term for how long a deleted project's backups linger.
- **Evidence.** `apps/web/src/pages/en/privacy.astro:100-187` and `terms.astro:61-134` read whole. On disk and cited by no plan record: research/sign-in-on-cloudflare.md §5 (GDPR Art. 13's checklist: "retention period or the criteria for it", "the right to lodge a complaint", legal basis, Art. 28 sub-processors "should be named"); research/optional-accounts-and-teams.md:324-333 ("The moment sign-up exists, GDPR Art. 8's digital age of consent becomes a real design question", default 16, "13 at the least", search-summary only); research/holding-someone-elses-unpublished-work.md §2 (UAE PDPL Arts. 22-23 on transfer). ADR 0236's limits record the UK cookie question and Saudi PDPL as unconfirmed; nothing plans the pages' completion. No lawyer is proposed: every line exists on a precedent's public page and in the corpus.
- **Mature handling.** The checklist above, on disk. Notion's terms were not fetched (the page served no text).
- **Seriousness.** Weakens trust.
- **Where it sits.** An S-10 follow-up unit, or web-6 (the owner's copy pass); the age line is owner policy, as the terms' header already says of its neighbours.

### RS-8 · unmapped · No way to report a problem from inside the studio, and nothing to report it with
- **What is missing.** Help has no contact, no "report a problem", no diagnostics; hello@ appears on the website only. The About window says the app has no version, and `KATIB_APP_VERSION = '0.0.0'` is written into every `.ktb`. With an app that deploys on every push and a server that deploys by hand, a report cannot say which build it saw.
- **Evidence.** Grep `hello@katibstudio` in `apps/studio/src`: none; grep `contact|email us|write to|report a|feedback|bug` in `apps/studio/src/pages/help/helpContent.ts`: none. ADR 0128 §1: the crash screen deliberately omits Excalidraw's prefilled issue and Sentry because "this studio has neither". `apps/studio/src/pages/about/AboutWindow.tsx:23` "no real version source"; `apps/studio/src/shared/persistence/ktbArchive.ts:72`. The surface audit's row 82 names the About line and not the route; the deployment assessment §8-12 calls support mail "the real recurring cost" and no row answers it.
- **Mature handling.** Google Docs' Help ▸ Send feedback (source under RS-6); Excalidraw's crash screen with a prefilled issue and the raw data dump (research/error-boundaries-and-recovery-ui.md).
- **Seriousness.** Blocks fixing; weakens trust.
- **Where it sits.** A small unit when the Help window leaves ADR 0237's frozen list; a build id is one Vite `define`.

### RS-9 · unmapped · No rehearsal environment for the server; migrations go to production by hand before the deploy
- **What is missing.** The server has one environment. A D1 migration is applied `--remote` to the live database before the deploy that needs it (`apps/share/wrangler.jsonc:13-25`); a wrong migration has no rollback but RS-2's untested Time Travel. The app deploys itself from `main` in two minutes while the server waits for a person (CLAUDE.md, Deploy), so the two run different code for a while after every shared-project change.
- **Evidence.** Grep `"env"` in the three wrangler files: none. `.github/workflows/gate.yml` runs tests only. `apps/share/package.json:11` `"deploy": "wrangler deploy"`.
- **Mature handling.** Wrangler environments: an `env.staging` block, bindings "must be specified per environment", `npx wrangler deploy --env staging` (developers.cloudflare.com/workers/wrangler/environments/, read 2026-09-25). Figma's own account of deploy-time behaviour (research/running-live-shared-editing.md §6.3).
- **Seriousness.** Loses work (a live database) at low probability.
- **Where it sits.** The runbook unit; and D-1 below, which is the same two-clock problem seen from the document model.

### RS-10 · unmapped · The owner's own accounts and secrets have no runbook
- **What is missing.** Where `BETTER_AUTH_SECRET`, the Google client secret and `SIGN_IN_ALLOW` are kept, who else could deploy if the owner's laptop died, what rotating the auth secret does (every session ends), the Cloudflare account's second factor and recovery, the registrar. The 360 folder covers the social accounts' recovery and backup codes and not these.
- **Evidence.** Grep `runbook|on-call|incident` over `docs/studio`: only road-0b's L-4 "breach runbook" and the corpus's breach-clock table (research/holding-someone-elses-unpublished-work.md:232). Grep `cloudflare|registrar|google cloud` in `docs/studio/360/02-PLATFORM-FOUNDATIONS.md`: nothing. `apps/share/wrangler.jsonc:16-18` says the secrets are "never written here" and nowhere says where they are.
- **Mature handling.** The corpus's own breach table ("Build the runbook to the GDPR's 72 hours") and the 360 folder's rule for every other account ("Save every account's backup codes in the password manager", `docs/studio/360/02-PLATFORM-FOUNDATIONS.md:40`).
- **Seriousness.** Loses everything at low probability.
- **Where it sits.** L-4 widened to the service runbook.

---

## B. The journey

### J-1 · unmapped · A writer's own projects reach a second device only as a file carried by hand
- **What is missing.** The account syncs nothing of the writer's own; Help says a `.ktb` copy "is how they move to another machine". A laptop that dies takes everything since the last export. This is an owner call, not a proposal: it sits against "A writer signs in only to share" (ADR 0236 §1.1) and NOW §1's sentence in A21.
- **Evidence.** `apps/studio/src/pages/help/helpContent.ts:1141`; grep `another (computer|device|browser|machine)|second (computer|browser)|between devices|across devices` over decisions, open-questions, roadmap, NOW, the unbuilt inventory: no other hit.
- **Mature handling.** In local-first tools the account is what unlocks sync and nothing else: Obsidian ("Sync is the one feature with a login"), Joplin's sync targets (research/optional-accounts-and-teams.md §1). The corpus never asks whether Katib's account should.
- **Seriousness.** Loses work; a missed chance the account already paid for.
- **Where it sits.** An A row.

### J-2 · unmapped · Signing out leaves every shared project readable on the device
- **What is missing.** After Sign out the library still lists the shared projects and their device copies stay in the browser's storage; the next person at a shared computer opens them. S-12 will keep fuller offline copies, so the exposure grows.
- **Evidence.** `apps/studio/src/pages/library/LibraryPage.tsx:327,330` ("Sign in to delete a shared project", "Sign in to leave"); `apps/studio/src/features/account/accountClient.ts:199-204` (sign-out is a POST and "the corner's own state" resets); the pattern record the account menu copied says at its step 4 "tldraw then clears the data it kept on the device for that account" (reference/patterns/account-menu.md:37) and the build did not do it; research/sign-in-behaviour-in-real-products.md holds the finding and no ADR cites the file.
- **Seriousness.** Weakens trust.
- **Where it sits.** One line in S-12.

### J-3 · unmapped, a standard · The canvas never says which language a passage is in (WCAG 3.1.2, Level A)
- **What is missing.** `lang` is set on `<html lang="en">`, the small-screen wall and the About window's Arabic name, and nowhere else. `<Bidi>` and the paragraph-direction tool set `dir` only. A screen reader reads an Arabic paragraph on the page with English pronunciation rules, and the browser's spell check judges it against the English dictionary. ADR 0164 fixed exactly this on the hand-off page and gives the reason ("A screen reader picks its pronunciation rules from lang"); the canvas, the inspector, the reader and the translations grid were outside it with no line saying so.
- **Evidence.** Grep `lang=|lang:` in `apps/studio/src/**/*.tsx` (tests and "language" excluded): `SmallScreenGate.tsx:79,93`, `AboutWindow.tsx:47` only; grep `lang` in `packages/core/src/canvasSchema.ts`, `paragraphDirection.ts`, `apps/studio/src/shared/canvas/*.ts`: none. ADR 0164:20,78,94 (its own scope: "no test opens the page in a real screen reader"). The a11y phase's axe run cannot see a missing `lang` on a part (ADR 0123).
- **Mature handling.** WCAG 2.2 SC 3.1.2 Language of Parts, cited by ADR 0164.
- **Seriousness.** Blocks a screen-reader writer in Arabic; a Level A miss.
- **Where it sits.** A fix unit in the Arabic family; S-1 below is where a person confirms it.

### J-4 · unmapped, a standard, hinges on a device check · Shortcuts match the key the layout produces
- **What is missing.** Every shortcut is matched on `event.key`, which the browser derives from the active keyboard layout. On an Arabic layout the key under "K" produces an Arabic letter; whether Cmd+K still reads "k" is browser- and platform-specific and nothing in the record has checked it. If it does not, an Arabic-only writer has no shortcuts.
- **Evidence.** `apps/studio/src/app/AppShell.tsx:118-129` ("Matched on `event.key`, not `event.code`"), `apps/studio/src/app/commands.ts:2796` `matchesEvent`; grep `keyboard layout|arabic layout|non-latin` over the shortcut code, research/keyboard-and-popover-contracts.md, ADR 0189 and 0062: nothing. HANDOFF constraint 8 lists key names among the harness's blind spots.
- **Mature handling.** MDN: `key` returns the value "taking into consideration the state of modifier keys such as Shift as well as the keyboard locale and layout" (developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent/key, read 2026-09-25). VS Code binds by scan code, "[KeyA]-[KeyZ]", which "remain consistent regardless of keyboard layout changes" (code.visualstudio.com/docs/configure/keybindings, read 2026-09-25).
- **Seriousness.** Blocks a writer if true; unverified.
- **Where it sits.** A B row until a real Arabic layout is tried in three browsers; then a fix unit if needed.

### J-8 · unmapped, small, to confirm · A second code may cancel the first
- **What is missing.** GOV.UK keeps the previous code valid when a new one is sent; the studio's pattern record has rows for Resend and for an expired code and no row on the old code, and Better Auth's plugin keeps one verification value per address. A slow email plus a press of Resend may leave the person typing a code that has just been cancelled, three tries from a lockout. Whether the plugin cancels it was not confirmed in its code this pass.
- **Evidence.** reference/patterns/sign-in-with-an-emailed-code.md rows 15, 16, 20; research/sign-in-behaviour-in-real-products.md §1 (uncited by any ADR); `apps/share/src/auth.ts:105-126`.
- **Seriousness.** Blocks a writer briefly.
- **Where it sits.** A C-2 follow-up after one test against the plugin.

---

## C. The decisions' costs (ADR 0220 to 0238)

### D-1 · unmapped · The shared-project wire and its stored checkpoints carry no version, and the first document-model change has no path through them
- **What it made necessary.** ADR 0236 §4 moved the canvas schema into core so the server runs it; every checkpoint in a project's object is that schema's JSON and every frame is parsed strictly. The improvement plan's first feature (lists, links, block quotes, "needs an ADR") changes the schema. Nothing says how an old checkpoint is read by a new schema, how a tab open for a week (or the installed app's cached bundle) is told to reload, or which of app and server deploys first; the app deploys itself from `main` and the server by hand (RS-9).
- **Evidence.** Grep `protocolVersion|PROTOCOL_VERSION|schemaVersion|wireVersion|frameVersion` over `packages/core/src/sharedProject`, `apps/share/src/projectRoom.ts`, `apps/studio/src/features/sharing`: none. ADR 0236 stated limits name only the object's table columns ("a later column needs a migration path"). The update prompt exists (`apps/studio/src/shared/pwa/registerStudioSw.ts`) and is not wired to any server message.
- **Mature handling.** Figma's own account: a deploy closed every open file and forced a burst of checkpoints, fixed with a write-ahead journal (research/running-live-shared-editing.md §6.3).
- **Seriousness.** Loses work: a shared project that will not open after a deploy.
- **Where it sits.** A line in ADR 0236 §4 and a section of the lists-and-links ADR, before improvement plan §4 item 1.

### D-6 · unmapped · S-12 will make a privacy sentence false and its brief does not carry the page
- **What it made necessary.** The privacy page says deleting a shared project "moves every document and its recent versions to the Trash on the owner's device". S-12 moves that Trash to the server. The S-12 brief has no line on the privacy page.
- **Evidence.** `apps/web/src/pages/en/privacy.astro:137-139`; grep `privacy|terms` in reference/patterns-brief-s-12-2026-09-24.md: none. S-10 rewrote the pages once; nothing keeps them in step with S-12 to S-17.
- **Seriousness.** Weakens trust.
- **Where it sits.** One line in every S brief that changes what the server holds, the way T1-2 and T1-7 did it.

### D-7 · unmapped · The podcast type needs the show-level answer the roadmap has not sequenced
- **What it made necessary.** The podcast grounding's structural finding is that "every planning tool checked keeps a backlog, roster or library at the SHOW level, above any one episode", and its open question Q1 asks whether a podcast project is one episode or one show. ADR 0029 says one project is one job; roadmap row L2 "Series and episode management across projects" is planned with no ADR and sits behind L8 rather than before it.
- **Evidence.** reference/podcast-grounding-tools-2026-09-25.md (structural finding), podcast-grounding-work-2026-09-25.md Q1; roadmap rows 93 (L2) and 99 (L8); ADR 0238 claimed 2026-09-24 (`tools/adr-number.mjs list`).
- **Seriousness.** A missed chance: designing the type before L2 repeats the rejected pattern of a type on another type's skeleton.
- **Where it sits.** ADR 0238's first section, or L2 moved above it.

---

## D. The untapped

### U-1 · untapped · Three formats declare a preview lens no code draws
- **What is unused.** Newsletter, Article and Web page declare `previewLenses: ['preview.paginated', 'preview.skim']`; ADR 0210 writes as if Paginated exists ("Skim reads the outline and Paginated reads the words"). The editor implements `preview.teleprompter` and the three ad frames only, so View ▸ Preview stays greyed for the three formats.
- **Evidence.** `packages/packs/src/formats.ts:292,498,1581`; `formats.ts:1430` (the landing page opts out of it by name); ADR 0210:53,109; `apps/studio/src/pages/editor/EditorPage.tsx:3535` and `packages/packs/src/previewFrames.ts:62-94` (the only ids resolved); grep `paginated` in `apps/studio/src`: none. The roadmap's C2 cell "the paginated page shipped" refers to the Format record.
- **Seriousness.** Blocks a writer at a greyed control the data promised; weakens trust.
- **Where it sits.** C2's remaining unit (the page frame) or M9; or the id leaves the three records.

### U-2 · untapped · The engine that says why a built packet is stale has no caller, and the row that needs it has no ADR
- **What is unused.** `productionFreshness` (`packages/core/src/deliverables.ts:888`) compares two source stamps and returns the reasons a packet has gone stale. Nothing calls it; `PublishView.tsx:663` builds a packet and drops its stamp. Roadmap L5 "A delta saying what changed since the editor's zip" is planned with no ADR.
- **Where it sits.** L5 starts here.

### U-3 · untapped · The version tree is derived and shown flat
- `buildVersionTree` and `VersionNode` (`packages/core/src/version.ts:111-128`) arrange versions by parent with a depth; `VersionHistoryPanel.tsx` shows a flat list. Docs' pattern, which S-14 copies, is flat, so the honest disposition is to delete the function or record why it stays.

### U-4 · untapped · Three job-wide readings computed and never shown
- `termRenameTotal` (`packages/core/src/renameTerm.ts:73`, "the one number the act reports") after Rename across the job; `jobKeywords` (`document.ts:3421`), the job-wide keyword index; `sectionsWithHandoffNote` (`handoffNotes.ts:68`), every section carrying a hand-off note. Each has zero callers outside tests. Small; where each lands is the instrument that owns it (ADR 0225, 0229, 0099).

### U-5 · untapped · The hand-off page has a builder nothing calls, and the L-2 brief points its builder at it
- `editorHandoffHtml` (`packages/core/src/deliverableExports.ts:1172`) is exported and called by nothing in core, packs or the studio (grep `editorHandoff|editor-handoff`, comments excluded); the live packet's page comes from elsewhere, not named by this pass. reference/readers-link-brief-l-2-2026-09-23.md names `editorHandoffHtml` as the page the link serves. Two builders of one page is the class ADR 0221 rule 1 forbids; the brief needs the live one's name before L-2 starts.

### U-7 · untapped · The landing page lacks the reader-awareness ladder the sales page has, with no stated reason
- `packages/packs/src/formats.ts:1341-1416` (landing page: hero, problem, section, proof, objection, closing call) declares no `sectionLadderId`; `:1869` (sales page) does; `packages/core/src/types.ts:405-418` explains the contrast with a video script only. A capability one Campaign asset has that another of the same shape would gain. Where: C7/M8 remains, or a comment stating the reason.

### U-9 · untapped research · Two entries on disk answer open rows and nobody wrote them back
- `research/creator-vocabulary-video-promise.md` (2026-08-28) headline: "promise" is not the studio's invention; it is the dominant term across five trades. A17 still says the strip's new craft name is awaited with "no candidates pre-loaded", and the owner's ruled direction (rename the strip, give the marks the bare word) has no craft term to rename to. The row and the entry disagree and neither cites the other.
- `research/sign-in-behaviour-in-real-products.md` (2026-09-24): tldraw clears the device at sign-out (J-2); GOV.UK keeps the old code valid (J-8). Cited by no ADR and no pattern record.
- (`research/web-app-memory-footprints.md` is also uncited; ADR 0153 closed its question, so nothing is lost.)

---

## E. Standards, beyond what the guards check

### S-1 · unmapped · The human screen-reader pass and the visual RTL read were "owner-scheduled" and never scheduled
- ADR 0122:96,121 and ADR 0123:99 name a real VoiceOver/NVDA session and a real visual RTL read as "load-bearing and owner-scheduled"; the unbuilt inventory §15 lists them; grep `voiceover|nvda` over roadmap.md, NOW.md, the A and B files, the archives and LOG.md: nothing. WCAG 2.2's criteria that only a person can check (2.4.11 Focus Not Obscured, 2.5.7 Dragging Movements, 3.3.8 Accessible Authentication) sit behind the same pass; axe's `wcag22aa` tag (ADR 0123:224) covers the automatable ones only. J-3 is what such a pass would have found.
- Seriousness: blocks a writer who uses a screen reader; weakens trust. Where: an A row (the owner schedules a sitting) or a debt row.

(The other standards named in the brief were checked and are held: printing of the script (`apps/studio/src/shared/printSheet.css`) with the shot list's print in surface audit row 60; supported browsers in Help ("tested on the Chromium, Firefox and WebKit engines", `helpContent.ts:98-99`) and the site's statement in website-gaps §16; Arabic fonts vendored (`apps/studio/public/fonts/noto-naskh-arabic-*`) with AR5 and D6 open; data protection law in RS-7.)

---

## The ten that matter most

1. **RS-1** The server can fail for a week and nobody is told: switch on Workers Logs and check `/health` from outside before S-11.
2. **RS-2** No backup of D1 or R2 and no rehearsed restore: run one D1 Time Travel restore and one project restore before the walk.
3. **D-1** The first document-model change (lists and links) will break shared projects because nothing versions the wire or the stored checkpoints, and the app and server deploy on different clocks.
4. **RS-3** Open sign-in with no quota is a bill anyone can run up and a spam relay under the studio's domain; the history snapshots grow forever.
5. **J-3** The page never says an Arabic passage is Arabic, a WCAG Level A miss ADR 0164 fixed only on the hand-off page.
6. **RS-5** A writer who loses their mailbox loses their account and every project they own, and nothing says what the studio does then.
7. **RS-6** Anyone can host a page under share.katibstudio.com with no account and no way to report it, a design from before accounts existed.
8. **J-1** A writer's own projects reach a second device only as a file carried by hand; whether the account should carry them is an owner call nobody has asked.
9. **RS-7** The privacy and terms pages miss the lines the corpus's own checklist and the precedents' pages carry: retention, legal basis, complaint route, transfers, minimum age, governing law, changes.
10. **U-1** Newsletter, Article and Web page promise a Paginated preview in their data that no code draws, so View ▸ Preview stays greyed for them.

## Every finding

| Id | Kind | Name | Area | Seriousness |
|---|---|---|---|---|
| RS-1 | unmapped | Nobody is told when the server fails | running service | loses work; weakens trust |
| RS-2 | unmapped | No backup or tested restore of the server's data | running service | loses work |
| RS-3 | unmapped | No quota per account; invitations an open relay; history uncapped | running service | loses money; weakens trust |
| RS-4 | unmapped (part stated limit) | Nothing is ever deleted on the accounts side; no retention period | running service | weakens trust |
| RS-5 | unmapped | No account recovery; no sign-out of other devices | running service | blocks a writer |
| RS-6 | unmapped | Anonymous page hosting on the studio's domain; no report path | running service | weakens trust |
| RS-7 | unmapped + untapped | Privacy and terms pages miss the checklist on disk | running service | weakens trust |
| RS-8 | unmapped | No way to report a problem; no build id | running service | blocks fixing |
| RS-9 | unmapped | No rehearsal environment; migrations by hand to production | running service | loses work (low probability) |
| RS-10 | unmapped | No runbook for the owner's accounts and secrets | running service | loses everything (low probability) |
| J-1 | unmapped | Own projects on a second device only by hand | journey: another device | loses work; missed chance |
| J-2 | unmapped | Sign-out leaves shared projects readable on the device | journey: leaving | weakens trust |
| J-3 | unmapped, standard | No `lang` on the page's Arabic passages (WCAG 3.1.2 A) | journey: Arabic writer | blocks a writer |
| J-4 | unmapped, standard, unverified | Shortcuts match on the layout's key | journey: Arabic writer | blocks a writer if true |
| J-8 | unmapped, to confirm | A second code may cancel the first | journey: sign-in | blocks a writer briefly |
| D-1 | unmapped | No schema or wire version for shared projects | decisions' costs (0236) | loses work |
| D-6 | unmapped | S-12 falsifies a privacy sentence; brief silent | decisions' costs (0236) | weakens trust |
| D-7 | unmapped | Podcast type needs L2's show-level answer first | decisions' costs (0238) | missed chance |
| U-1 | untapped | `preview.paginated` declared, never drawn | untapped: pack data | blocks a writer |
| U-2 | untapped | `productionFreshness` uncalled; L5 has no ADR | untapped: core | missed chance |
| U-3 | untapped | Version tree derived, shown flat | untapped: core | missed chance (small) |
| U-4 | untapped | Three job-wide readings never shown | untapped: core | missed chance (small) |
| U-5 | untapped | `editorHandoffHtml` uncalled; L-2 brief points at it | untapped: core | blocks the L-2 builder |
| U-7 | untapped | Landing page lacks the sales page's ladder, no reason | untapped: packs | missed chance (small) |
| U-9 | untapped | Two research entries answer open rows, unwritten back | untapped: research | missed chance |
| S-1 | unmapped, standard | The human screen-reader and RTL pass never scheduled | standards | blocks a writer; weakens trust |

---

_Filed 2026-09-25 by the main session (Opus 5.5), verbatim; its brief is beside it (`research-2026-09-25-unmapped-untapped-brief.md`). D-7 is answered by ADR 0238 point 1 (a show is one project). Each other finding enters the plan only through an ADR or a roadmap row._
