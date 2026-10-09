# Blindspots, 2026-10-09: what nobody here has considered

**Provenance:** Fable 5.1 · subagent · 2026-10-09

The owner's order (2026-10-09): find "the things we haven't considered at all ... in all stages in all specialties", with no list and no constraints, after first defining what is already known so as not to look there. Read-only: no code or record was changed. Every path is under `/Users/monzirbashir/Downloads/deewan-local/` unless it is a web address.

## What a blindspot is, for this pass

A blindspot is something that would change what the studio builds, says, costs or risks, and that appears in no Charter line, roadmap row, ADR, open question, research entry, reference file or line of code at HEAD `30398824`, except at most as a stray word in a raw research dump that nobody carried forward. Anything decided, planned, deferred, refused, or named as a limit or a left-open row is known and is not here, whatever its state. The 2026-09-25 pass (`research-2026-09-25-unmapped-untapped.md`, 26 findings on the running service, the journeys and the untapped code) is known in full and is not repeated.

## Where I looked

The known: `CLAUDE.md`, the Charter, the roadmap (108 rows), NOW, the log and its two archives, the 251 ADR titles and the ones named below, both open-question files, `research/INDEX.md` (about 140 entries), the reference folder's listing, the idea atlas (about 900 candidates in 32 domains, harvested whole), the writer-clusters map, the 12 raw landscape passes, the unbuilt inventory, the feature register (100 rows), the deployment assessment, the 360 launch folder, the service-gaps design, the server cost sizing, and the public site's privacy, terms, about, help and licence pages. The code: every app and package, the D1 schema, the Durable Object's tables, the auth setup, the routes, the headers, the tests and CI. The live product: `katibstudio.com`, `app.katibstudio.com` and `share.katibstudio.com` fetched with their headers, robots and manifest.

The method: for each field a product like this lives in (the writer's world outside the studio, the writer's browser, the region as a place, the server's handling of other people's files, the public promises against the wire, distribution, the method of grounding itself, who has used it), I named what the records would have to say, then counted the mentions of each candidate across `docs/studio`, `apps` and `packages` (node_modules, dist and the legacy `app/` excluded) and read every hit for the low counts. A candidate survived only when the hits were absent or incidental. Three outside claims were checked by address on 2026-10-09 and are cited where used.

---

## 1. Nobody but the owner has ever used it, and the plan has no row that changes that

**What nobody considered.** The studio has been live with open sign-in since 2026-09-24. In the whole record there is no trace of a person other than the owner (and the agents) using it: no walkthrough with a second writer, no interview, no pilot, no beta, no feedback. The roadmap's 108 rows contain no row whose job is to put the studio in front of a writer or to hear one. By design the app sends no analytics (ADR 0128), and the only inbound channel is `hello@` on the website (RS-8 covers the missing report-a-problem route, not this). The 360 launch plan is a plan for posting on five platforms; it has no step for listening. The deployment assessment of 2026-08-23 said, in order, "Put it in front of ten Arabic-speaking creators ... Watch, don't pitch. This is the whole game for the next two months" (§11 step 4); seven weeks on, nothing has sequenced it.

**Why it matters.** Every principle says the studio is for a broad audience and not for the owner, and every surface copies a published precedent instead of a measured writer. That is a sound way to avoid inventing, and it leaves one question nobody can answer from the record: does any Arabic or English writer who is not the owner get from a brief to a hand-off in it. The assessment named "the core bet is unvalidated" (§8 item 10). A year of records is being built on an untested premise while the tool is already public.

**Where I looked and found nothing.** `rg -i 'user research|usability|interview|ten arabic|watch, don|real creators|first writers|beta|pilot'` over `roadmap.md`, `NOW.md`, both open-question files and the Charter: one hit, NOW §1's "Real creators using it is the destination". The same over `decisions/`: 8 hits, all quoting precedents' own copy (ADR 0212:144). `rg -i 'first (real )?(writer|user)s?|tested with|feedback from (a|the) (writer|user|creator)'` over the log and its archives: none. The 360 folder's INDEX: setup, assets, copy, calendar, guardrails; no listening step.

**What mature products do.** Every product the studio copies ships with a way for a person to be watched using it and a way to say what broke: Google Docs' Help ▸ Send feedback, Notion's in-app support, Figma's community and feedback link. A new product of the studio's size runs its first ten users by hand (Obsidian, tldraw and Excalidraw all began with a public Discord and a handful of watched users).

**Where it would land.** A roadmap row of its own, before any further type: ten writers (five Arabic, five English, none the owner), one real piece each, watched, with what they could not do written to `reference/`. Its findings enter the plan the way research does, through an ADR.

## 2. The writer's browser is not a clean room: Chrome will offer to translate the English chrome into Arabic, and the page is not marked against it

**What nobody considered.** The chrome is English by decision until L10. An Arabic-speaking writer on Chrome, Edge or Samsung Internet with Arabic as the browser language is offered "Translate this page?" on an English page, and many accept it by habit. Google Translate then rewrites the text nodes of the whole page in place: the menus, the Inspector, and the ProseMirror editing host with the writer's own words in it. Two things follow. React cannot reconcile text nodes it did not write and throws `Failed to execute 'removeChild' on 'Node'` on the next state change (facebook/react#11538, read 2026-10-09: it affects React 16 and later, Chrome with translation on). And ProseMirror reads DOM mutations under its editing host as edits (that is how IME input reaches the document), so the translated words may be written back into the writer's document and, in a shared project, sent to the server as steps. The second half is to be proved by one check in a real Chrome; the first is documented. The same class holds for browser extensions that write into `contenteditable`: Grammarly and its kin are known to corrupt ProseMirror and Slate documents, and Notion, Linear and others set `data-gramm="false"` on their editors for that reason.

**Why it matters.** The audience is largely MENA, on Chrome and Samsung Internet, and the chrome is English for the foreseeable future. This is the most likely crash a new Arabic writer meets, and the most likely way a writer's text is silently changed, and neither is in any record.

**Where I looked and found nothing.** `rg -i 'notranslate|translate="no"|google translate|auto-translate|page translation|chrome translate'` over `docs/studio`, `apps`, `packages`: 11 files, every one about the do-not-translate mark for translators (ADR 0072's concept), none about the app's own DOM. `rg 'translate=' apps/studio/index.html apps/studio/src -g '*.tsx' -g '*.html'`: only `onRemoveDoNotTranslate` props. `rg -i 'grammarly|data-gramm'`: 35 files, all citing Grammarly's findings UI as a precedent; no handling. `rg -i 'removeChild|translate bar'`: 5 files, none on this.

**What mature products do.** The HTML standard's `translate="no"` attribute (W3C i18n, "qa-translate-flag", the very page ADR 0072 cites for the content mark) on the editing host and on the chrome that must stay as written; `data-gramm="false"` and `spellcheck` handling on the editor, which Notion, Linear and Slack do.

**Where it would land.** A fix unit in the editor family: one attribute on the editing host and the chrome, one real-Chrome check with translation on, one with a writing extension installed. The second a line in `HANDOFF.md` constraint 8's blind-spot list: the harness never has a translating browser or an extension.

## 3. The studio's links arrive inside WhatsApp, Telegram and Instagram, where its sign-in and its storage do not work

**What nobody considered.** In the region the studio is for, a brief, a draft and the feedback on it travel by WhatsApp, with a voice note as the normal form of a client's comment. An invitation link, a comment email's link or a reader's link tapped there opens in the chat app's own in-app browser, not in Safari or Chrome. Three things break at once. "Continue with Google" is refused there: Google's OAuth policy says "a developer must not direct a Google OAuth 2.0 authorization request to an embedded user-agent" (developers.google.com/identity/protocols/oauth2/policies, read 2026-10-09; the request fails with Google's `disallowed_useragent` page). The in-app browser has its own storage, so the project's device copy, the session cookie and "the keyboard bar" all land in a webview the writer will never find again, and the next tap from the chat opens a fresh one. And the chat's link preview fetches the invitation page, so the project's title is read by the chat service's servers before anyone signs in.

**Why it matters.** This is the first touch of every second person the studio reaches: the editor, the presenter, the client. The journeys were grounded end to end (ADR 0237) from the email to the page, and every one assumes the link opens in a browser. The owner ranked comments on a phone as the surface editors may refuse the app over; a comment link from WhatsApp is the commonest way one is opened.

**Where I looked and found nothing.** `rg -i 'webview|in-app browser|disallowed_useragent|embedded browser'`: 14 files; the only ones about the studio are the iOS note that out-of-scope links open an in-app browser (`patterns/journeys/signing-in-and-sharing-on-a-phone.md:14,37`, "verify on a device") and WKWebView's storage quota (`research/local-first-data-safety.md:20`). The inbound case has no line. `rg -i 'whatsapp'`: 8 files; the studio's own mentions are the phone's share sheet for a `.ktb` and Careem's SMS fallback. `rg -i 'unfurl|link preview'`: 4 files, none on the invitation. Voice notes: `FR-U050` (a candidate for playback flags), nothing on review.

**What mature products do.** Notion, Figma and Docs detect the embedded browser and show "Open in Safari/Chrome" before sign-in; Google's own policy page names the system browser and custom tabs as the allowed path. Frame.io and Docs set `noindex`/no-preview on share links. Loom and Frame.io take voice and video comments; Docs does not, and that is a choice to make, not a gap to ignore.

**Where it would land.** A line in the invitation and comment-link journeys (ADR 0237's records) for the embedded-browser case, with the "Open in your browser" step the precedents show; a decision in road-0b on what a client's voice note is in the review round.

## 4. A file in a shared project is served back from the server's own origin with whatever type the uploader gave it

**What nobody considered.** `GET /api/projects/:id/materials/files/:key` returns the stored bytes with the uploader's `Content-Type`, no `X-Content-Type-Options: nosniff`, no `Content-Disposition: attachment`, no CSP, and no allow-list of types on the way in (`apps/share/src/materialFileRoutes.ts:85,98,123`); `text/html` is a kind the studio names on screen (`apps/studio/src/pages/editor/materials/fileFacts.ts:19`), and SVG is an image. The session cookie is set for `katibstudio.com` so it reaches `share.` and `app.` alike (`apps/share/src/auth.ts:124-128`). So an editor on a shared project can keep an HTML or SVG file as a material, and any member who opens it gets a page that runs as them on `share.katibstudio.com`: it can list their projects, read every document, call `/api/account/export`, or change their email. The reader's-link pages were hardened with a nonce CSP and an HTML rewriter (`pageSecurityHeaders.ts`, `pageRewrite.ts`); the materials route, built later under MB-3, got none of it.

A second thing on the same path: when a project is deleted forever, `purge()` deletes the history bucket and the object's tables (`projectRoom.ts:1085-1097`), and the `MaterialFileBucket` interface has `has`, `put` and `get` with no `delete` (`projectRoom.ts:179-183`). The files stay in R2, under the account's 1 GB count and the studio's bill, after the project and even the account are gone. The privacy page says "Deleting it forever deletes the server's copy for everyone" (`apps/web/src/pages/en/privacy.astro`, the paragraph on the Trash); for a material's file that is not true. The stated rule at `projectRoom.ts:132-135` is about a file inside a living project; it says nothing of the project's end.

**Why it matters.** The first is the one class of hole the whole shared-project design is otherwise careful about, and it is reachable by any editor on any shared project. The second is money that never stops and a public sentence that is false.

**Where I looked and found nothing.** `rg -i 'content-disposition|nosniff|text/html|stored xss|script in a file'` over ADR 0244, the projects-on-the-account grounding, the sync grounding, `materialFileRoutes.ts` and `fileFacts.ts`: only the `text/html` kind label. The MB-3 log line names the 25 MB cap and the 1 GB count and nothing of serving. `rg -i 'r2|bucket|delete|purge|forever' decisions/0244-*`: the caps only. The 2026-09-25 pass predates MB-3.

**What mature products do.** Google Drive, GitHub and Figma never serve a user's file from the origin that holds the session: Drive from `googleusercontent.com`, GitHub from `githubusercontent.com`; where a file must be served, `Content-Disposition: attachment`, `nosniff` and a sandboxing CSP (`sandbox; default-src 'none'`) are the standard headers. Deleting a Drive file deletes its bytes.

**Where it would land.** A fix unit on ADR 0244/MB-3: the three headers on the route, an allow-list of kinds on the way in, and a `delete` on the bucket wired into `purge()`; one line on the privacy page. The class, "a route added after the audit keeps the audit's headers", belongs in ADR 0240's checklist.

## 5. The app calls Google on every load, and the privacy page says Google takes no part

**What nobody considered.** `apps/studio/index.html:60-63` preconnects to `fonts.googleapis.com` and `fonts.gstatic.com` and loads the Fraunces display face from Google's CDN on every start; the service worker caches those responses (`vite.config.ts:48,59`). The privacy page says "Google takes no part when you sign in with a code" and names Cloudflare as the only processor. The licence side of Fraunces was considered (ADR 0117, `research/font-license-compliance.md` §4: "needs nothing: it loads from Google's CDN"); the privacy side was not. A German court held in 2022 that loading Google Fonts from the CDN sends the visitor's IP address to Google without consent and breaches the GDPR (LG München I, 3 O 17493/20, 20 January 2022; secondary reports read 2026-10-09). The studio reaches EU visitors through a free tier, which `research/holding-someone-elses-unpublished-work.md` already notes brings GDPR Art. 3(2) into play.

The wider class is the one D-6 found once on 2026-09-25 for the Trash sentence: nothing checks what the public pages promise against what the app actually does on the wire. The site's evidence guard checks quotations against ADRs, not against network traffic.

**Why it matters.** A privacy page that is wrong on a point a court has ruled on is a trust cost, and the fix is the one the other four families already took: self-host the woff2 files.

**Where I looked and found nothing.** `rg -i 'google fonts|fonts\.googleapis|fraunces' apps/web/src/pages/en/privacy.astro`: nothing. The same over ADR 0117, ADR 0148, ADR 0152 and the font research: licence only. `rg -i 'nothing (leaves|is sent)|does not send|third part' privacy.astro`: the page speaks of Cloudflare and Google sign-in only.

**Where it would land.** A fix unit: vendor Fraunces beside Newsreader; one sentence on the privacy page until then. A guard for the class: a test that lists the hosts the built app may contact and fails on a new one.

## 6. Arabic scripts for video are written in dialect, and every Arabic check rests on a Modern Standard Arabic word list

**What nobody considered.** The YouTube creators the studio is for write their scripts the way they speak: Egyptian, Gulf, Levantine, Maghrebi. The Arabic the studio checks against is Modern Standard Arabic: the two spelling questions (ADR 0173) and the findings that "read Arabic" (ADR 0171) rest on the AyaSpell stem list, an MSA lexicon. No record says what those checks do when the script is in dialect, and the honest answer is that they flag the writer's own words as misspelt, line after line, which is the "punished, not augmented" outcome the owner's principles forbid. Dialect appears in the record only as a register a translation can be labelled with (ADR 0067) and as a "dialect lexicon" candidate (`FR-U` row, unsequenced). Arabizi (Latin letters with digits, the register of youth copy and comments) is in two research files and nowhere else.

**Why it matters.** This is the studio's one Arabic-specific instrument family, and for its largest Arabic audience it may read as wrong on every page.

**Where I looked and found nothing.** `rg -i 'dialect|عامية|colloquial'` over ADR 0163, 0171, 0173, 0174 and `packages/core/src/arabicSpelling.ts`: nothing. Over all of `decisions/`: four ADRs, each about translations' register or a Short's language. `rg -i 'arabizi|franco'`: two research files only.

**What mature products do.** Word and Docs' Arabic spell-checkers are MSA and are simply turned off by dialect writers, which is why the research entry on Arabic software reads as it does; no shipped tool checks dialect. The honest shapes are a per-project language variety that turns the MSA checks off or scopes them, which ADR 0067's picker already carries for translations, and a writer's own-words list, which ADR 0186 already holds.

**Where it would land.** A line in AR2 or ADR 0171: what the checks do under each variety the picker names; proved on a real dialect script.

## 7. The region as a place: its advertising law, its calendar, and who can sign in

**What nobody considered.** Three things about MENA as a jurisdiction, each with evidence of absence.

- **The disclosure line the studio ships is the United States'.** The sponsorship fields and their help text cite the US FTC's 16 CFR 255.5 and YouTube's tick-box (`packages/packs/src/packagingProfiles.ts:36-37,348,353`; `formats.ts:85`). The Gulf's own rules, which bind the studio's audience, appear nowhere in pack data: the UAE Media Council's advertiser permit required of paid social content since 2025, Saudi GCAM's influencer licence (Mawthooq), and the Arabic disclosure word the platforms and regulators expect (إعلان, "advertisement"). The research knows the UAE National Media Council (`checks.ts:975`, on superlatives) and the MENA market pass names the permits; no decision carries them, and the mandatories lens (ADR 0191) is per format, not per country.
- **The calendar.** Hijri dates and Ramadan as the production season appear only as date-format research (`research/arabic-editorial-style-and-language-technology.md:100`, `project-awareness-2026-09-25/web-W4-arabic.md:38`). The series instrument (ADR 0239 I-3), the podcast's seasons (ADR 0238), the send calendar (M13) and the premiere time all run on a Gregorian week with no notion of the Friday–Saturday weekend or of the month that sets every MENA channel's year. `rg -i 'hijri|ramadan|رمضان'` over `decisions/`, the roadmap and NOW: nothing.
- **Sanctions.** Every service the studio rests on is a US company (Cloudflare, Google sign-in, Google Fonts), and US sanctions decide who those companies may serve; Arabic reaches writers in places that have been on that list (Syria until 2025, and the list moves). Which of the studio's doors open for such a writer, and what the closed one says, has never been asked. `rg -i 'sanction|ofac'`: 18 hits, every one the English word "sanctioned" in another sense.

**Why it matters.** The one legal sentence the studio puts in a creator's description is the wrong country's; the one calendar every Arabic channel plans by is absent from the instruments that will plan; and a slice of the Arabic audience may be locked out at the door with no message.

**Where it would land.** The disclosure as pack data per destination country (the lens seam ADR 0191 built); a calendar decision in ADR 0239 before I-3; a line in ADR 0236 §5 on who the sign-in serves.

## 8. The phone studio is invisible where phone users look

**What nobody considered.** The phone studio (ADR 0247) is a web app opened from a link; it is not in the App Store or Google Play, where a MENA phone user looks for anything. Huawei phones, common in the Gulf and Egypt, ship without Google services and without Chrome, and their default browser's PWA support is its own. The record's one mention of a store is the Apple Developer Program fee for notarisation (`assessment-research-2026-08-23/deployment-and-subscription-costs.md:162`); the paths that put a PWA in a store (Trusted Web Activity on Play, PWABuilder for both) are nowhere. The same phone studio also has no push notifications: a comment or a mention reaches a phone by email five minutes later, where Docs, Notion and Figma push at once (`rg -i 'push notification|web push|pushmanager'`: 5 files, none about the studio).

**Why it matters.** The owner designed the phone whole as a phone app; a phone app nobody can find in a store, that cannot tell its writer a comment arrived, is half of one.

**Where it would land.** A distribution row beside PH (store listings are a known PWA path with no code change for Play, and a thin wrapper for iOS), and a decision in ADR 0247 on push for comments.

## 9. The grounding method reads its precedents in English only

**What nobody considered.** Every surface copies a published pattern from Google, Apple, Microsoft, Figma, Notion, Scrivener (ADR 0237, 95 pattern records and 49 journeys; 136 of those files cite one of the English-first products, and the three that mention an Arabic-native product do so in passing). Every one of those products ships an Arabic build, and the Arabic build is the real precedent for L10, for the Arabic strings and for the phone's Arabic: Word in Arabic, Docs in Arabic, iOS Settings in Arabic, Pages in Arabic. Not one has been opened. The only line that says so is B8, for the B/I/U glyphs. The 183 shipped Arabic strings were translated by an AI and have waited for a native read since 2026-08-24 (A12, known); what is not known is that when L10 comes the method as written will translate the English chrome again rather than copy the Arabic chrome the giants already published.

**Why it matters.** The owner's rule is to copy, not invent; for Arabic the studio has so far invented, because the copying stopped at the English edition.

**Where I looked and found nothing.** `rg -i 'arabic build|arabic (edition|version) of (word|docs|pages|notion|figma)|in arabic.{0,30}(word|docs|pages)'` over `decisions/`, `reference/patterns/` and `HANDOFF.md`: B8 only.

**Where it would land.** One line in `HANDOFF.md` constraint 2: a pattern record for a surface that carries Arabic cites the precedent's Arabic build beside its English one.

## 10. The work belongs to a person, never to a channel or an agency

**What nobody considered.** Every project on the server is owned by one person's account (`shared_project.owner_user_id`); there is no team, workspace or organisation, and no admin who can reclaim what a departed writer owned. Ownership transfer exists and is the leaver's choice. The research on teams (`research/a-team-inside-one-studio-project.md`, `team-sharing-in-docs-figma-notion.md`) is about people on one project; Better Auth's organisation plugin is cited for its member caps only. A channel with a rotating writers' room, or an agency with staff, is the shape of most MENA production, and in Google Workspace, Notion and Figma the organisation holds the work and can take it back when a person leaves.

**Why it matters.** The first agency that adopts the studio loses its scripts the first time a writer leaves without clicking "transfer", and the privacy page already names an individual as the holder of everything.

**Where I looked and found nothing.** The code survey: "Team or organisation entity: not found". `rg -i 'workspace owner|organisation|organization|admin can'` over ADR 0236 and 0248: the plugin's caps only.

**Where it would land.** An owner question first (is the studio for people or for teams), then a row; the precedent is Google's and Notion's organisation-owned content.

---

## Smaller, each concrete and unconsidered

- **No "by continuing you agree" line at sign-in.** The sign-in screens and their three pattern records (`patterns/sign-in-with-an-emailed-code.md`, `sign-in-with-google.md`, `sign-in-when-an-app-works-signed-out.md`) carry no terms or privacy line; Google, Notion and Figma all show one. Without it the terms bind nobody. `rg -i 'agree to the terms|by continuing|by signing in|accept the terms' apps/studio/src apps/share/src`: nothing.
- **The Arabic name's spelling.** The mark is استديو الكاتب by the owner's ruling (ADR 0184); the common spelling Arabic speakers type is استوديو, and the site's own Arabic strings use that form for everything but the name (`apps/web/src/i18n/ui.ts:42,47-52`). Nobody has asked which spelling a writer will type into Google or a store, so the Arabic site (web-7) may be unfindable by its own name.
- **Three localhost origins are in the production origin list** with credentialed CORS (`apps/share/wrangler.jsonc:156`). Any program listening on port 5175, 5176 or 4173 on a writer's machine can read their account. The comment says to override it per environment; nothing does.
- **The reader page's comment list is built with `innerHTML`** (`apps/share/src/client/comments.ts:184,238`) and the file that renders it says it is smoke-tested only; whether a comment's body is escaped was not traced by this pass or any record.
- **No way to block or report a person** inside a shared project, only to remove them. Docs has "Block user" and "Report abuse" for exactly the mention-spam a member can send under the caps. `rg -i 'block (a |the )?(user|person|member)'`: nothing.
- **The next person is often the same person on another app.** Most MENA creators are one person who edits in CapCut on the phone they wrote on. The hand-off is a zip for an editor; CapCut appears in the 360 research and once in ADR 0144. L9 (multi-destination packaging) names no destination.
- **Dates and lists follow the browser's locale, never the project's language**: about twelve `toLocaleString()` calls and a hard-coded `Intl.ListFormat('en')` (`pages/library/OfflineChangesBanner.tsx`). An Arabic writer on an English browser reads English dates in an Arabic project.

## Known already, but with no home (not blindspots; listed so they are not mistaken for ones)

- The app has no Content-Security-Policy or HSTS; the site has both. Named on 2026-09-17 (`reference/co-writing-grounding-2026-09-17.md:236`, "The app ships with no CSP today") and never a row. Confirmed live on 2026-10-09: `app.katibstudio.com` answers with `x-robots-tag` and cache headers only.
- Where the data lives (a region, for Saudi and UAE law) was raised in the deployment assessment's nine-point list and no ADR decides it.
- Money: tiers were priced on 2026-08-23 and A21 holds a "$5 a month" line; the roadmap has no row, and ADR 0249 now pays a real bill.
- The holder of everyone's data is an individual, not an entity (privacy page; the assessment's UAE setup section).
- The real-Android typing obligation (`HANDOFF.md` constraint 7) and the screen-reader sitting (S-1) have never been discharged.
- The 2026-09-25 pass's RS-4 to RS-10 and J-1 to J-8 still have no rows.

## What I checked and found already considered

So the sweep is visible: ad regulation on superlatives (checks.ts), OCR of a page (ADR 0244, a separate decision), session targets and deadlines (ADR 0026, FR-U262), hashtags (ADR 0030), music and sound cues (ADR 0238 P-3), the Arabic keyboard layout (J-4), the in-app report route (RS-8), quotas and spam (RS-3), account recovery (RS-5), emails in both languages (`signInCodeEmail.ts`, `sharingEmails.ts`), Quranic marks (`arabicText.ts`, the typography research), forced-colours mode (`packages/ui/src/base.css`), reduced motion (16 files), Apple Pencil (roadmap row 46), handwriting (atlas), dictation (the Edit menu record, system-provided), the service ending (`research/holding-someone-elses-unpublished-work.md`), trademark (A15, waived by the owner), the Mac app of the same name (assessment §8), Arabic fonts and their fallbacks (`fonts.css`), the hand-off's Arabic survival in editors' tools (`research/arabic-read-aloud-and-handoff.md`, "What breaks Arabic on the way out"), WhatsApp as a share-sheet target (phone design), minimum age and GDPR Art. 8 (RS-7), two-factor sign-in for the studio's own social accounts (the 360 folder).
