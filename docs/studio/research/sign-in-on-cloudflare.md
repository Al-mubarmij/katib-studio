# Sign-in and accounts on Cloudflare

**Provenance:** Claude Sonnet 5 · subagent · 2026-09-23

**Index summary:** Better Auth runs on Workers + D1 through its own Kysely support (no wrapper
needed), was acquired by Vercel in July 2026 but stays MIT and community-led, and carries a real,
recurring advisory volume alongside a one-day turnaround on its one Critical CVE. Cloudflare's own
Email Service now sends to arbitrary recipients — new since the corpus's last pass — and is the
natural first choice for invitations and sign-in codes. GDPR's Art. 13 checklist, Art. 6 lawful
basis, and Art. 28 sub-processor duty are added here; Saudi Arabia's PDPL could not be confirmed
from SDAIA's own text (every fetch was rejected) and is search-summary only throughout. MENA
sign-in-method evidence stays thin: this pass found no first-hand data beyond what
`optional-accounts-and-teams.md` §6 already recorded.

_Method note: read first — `research/optional-accounts-and-teams.md` (already weighed Clerk,
Auth0, Supabase Auth, Firebase Auth, WorkOS and named Better Auth), `research/local-first-and-the-
second-person.md`, `research/holding-someone-elses-unpublished-work.md`, `reference/cloud-handoff-
recommendation-2026-09-03.md`. This pass fetched primary pages directly where possible; several
Better Auth doc paths and the SDAIA domain returned 404/403/timeout to every direct-fetch attempt
made, and those findings are marked **search-summary only** rather than asserted as fetched. Full
findings, with every URL and date, are in the S-1 grounding pass's part file (S-1 Part B,
2026-09-23); this entry is the corpus's persisted summary of the same pass._

## 1. Better Auth on Cloudflare Workers and D1

Better Auth talks to D1 through its own built-in Kysely adapter (better-auth.com/docs/concepts/
database, read 2026-09-23): D1 "only accepts queries through Cloudflare Workers," so migrations run
through the framework's own `getMigrations` endpoint rather than a CLI, and that migration path "is
only supported for the built-in Kysely adapter." `better-auth-cloudflare` (github.com/zpg6/better-
auth-cloudflare, read 2026-09-23) is a **third-party** convenience wrapper (594 stars, 39 forks,
MIT) adding optional KV secondary storage, R2 file storage and Cloudflare geolocation — not
required; plain Better Auth + D1 is enough, matching what `apps/share` already does.

**Session model** (better-auth.com/docs/concepts/session-management, read 2026-09-23): cookie
`session_token`, **7-day** default lifespan, **1-day** rolling `updateAge`, a session counts
"fresh" within **1 day** (`session.freshAge`, also gates account deletion). Revocation:
`revokeSession()`, `revokeOtherSessions()`, `revokeSessions()`.

**Google sign-in** (better-auth.com/docs/authentication/google, read 2026-09-23): `clientId` +
`clientSecret` under `socialProviders.google`; `baseURL` must be correct or the callback defaults
to `localhost` in production; callback path `/api/auth/callback/google`.

**Email sign-in by code**, the `emailOTP` plugin (better-auth.com/docs/plugins/email-otp, read
2026-09-23): the studio implements `sendVerificationOTP()`; defaults are a 6-digit code, **300
second** (5-minute) expiry, **3 allowed attempts** before invalidation (`TOO_MANY_ATTEMPTS`);
default resend mode `rotate` (new code each time).

**Rate limiting** (better-auth.com/docs/concepts/rate-limit, read 2026-09-23): on by default in
production, **100 requests/60 seconds**, `/sign-in/email` pre-tightened to **3/10 seconds**.
**The default storage is in-memory and the docs themselves say this "may not be suitable...
particularly in serverless environments"** — the studio's Worker deployment needs
`storage: "database"` (D1) or `storage: "secondary-storage"` (KV) instead.

**CSRF** (better-auth.com/docs/reference/security, read via search 2026-09-23, search-summary
only): non-simple-request + `Content-Type: application/json` requirement, `Origin` checked against
`trustedOrigins`, `SameSite=Lax` cookies by default, Fetch Metadata headers as a second check on
sign-in/sign-up specifically.

**Deleting an account** (better-auth.com/docs/concepts/users-accounts, read 2026-09-23): disabled
by default; requires a valid password, a fresh session, or an emailed verification token
(`sendDeleteAccountVerification`) for OAuth-only accounts; `beforeDelete` can throw `APIError` to
abort, `afterDelete` runs cleanup. Described as a "hard delete" of the user row; **whether linked
account/session rows cascade automatically is not confirmed this pass.**

**Organisation plugin** (better-auth.com/docs/plugins/organization, read 2026-09-23): three
built-in roles — **owner** (full control), **admin** ("all the actions except for deleting the
organization or changing the owner"), **member** ("no control... other than reading the data") —
plus emailed, expiring (**48-hour** default) invitations, a **100-member** cap and a
**100-pending-invitation** cap, both configurable. **This role ladder is an organisation-management
shape, not the studio's editor/commenter/viewer project-role shape from ADR 0236 §1** — S-2 needs
its own role table or a mapping, not a reuse of the plugin's enum as-is.

**Maturity.** First release **28 September 2024** (search-summary, several outlets agree), by
independent developer Bereket Engida. **Vercel acquired Better Auth 7 July 2026**
(vercel.com/blog/vercel-acquires-better-auth, fetched directly 2026-09-23): *"The library remains
free and open source under MIT,"* stays *"framework-agnostic, runs anywhere,"* same team, same
governance. At acquisition: **4.7M+ weekly downloads, 850+ contributors**. Current stable per the
most recent bulletin found is **1.6.14** (2 June 2026); a search pass found a newer **1.7.5**
release ("published 8 days ago" per a snippet, not independently verified) as of 2026-09-23.

**Security.** CVE-2025-61928, **Critical, CVSS 9.3** (unauthenticated API-key creation): disclosed
2 October 2025, **patched the next day** in 1.3.26. The June 2026 bulletin
(better-auth.com/blog/security-update-june-2026, fetched directly) lists roughly a dozen more
advisories in one sweep, several Critical/High, mostly in plugins (`@better-auth/sso`,
`@better-auth/scim`, `@better-auth/oauth-provider`) rather than the core, including an
**organisation-invitation-ownership** issue — directly relevant if the organisation plugin is used.
**Read together: fast triage, but a real recurring advisory volume** — worth a version pin and a
subscription to the advisory feed.

## 2. Across subdomains: `app.katibstudio.com` and the server

Better Auth's `crossSubDomainCookies` (better-auth.com/docs/concepts/cookies, read 2026-09-23):
`advanced.crossSubDomainCookies.enabled = true` + a `domain`, set "to your root domain (e.g.
`example.com`)" to share the cookie across subdomains; the docs' own guidance: "Only enable... if
it's necessary" and prefer "the most specific scope needed." Cookies are `Secure` only in
production by default (`useSecureCookies: true` forces it). Every subdomain reading the cookie must
also be in `trustedOrigins`. CORS (no working `docs/concepts/cors` path found — 404 — so this is
search-summary only, corroborated by MDN's general rule, fetched directly): the server's CORS
response must name the app's origin **explicitly**, never `*`, with `Access-Control-Allow-
Credentials: true`; the app's `fetch()` calls need `credentials: "include"`. MDN, verbatim: "the
server must not specify the `*` wildcard for the `Access-Control-Allow-Origin` response-header
value [when responding to a credentialed request]... but must instead specify an explicit origin."
**All four pieces (cookie domain, trustedOrigins, explicit CORS origin, client credentials mode)
have to be set together**; several GitHub issue titles found this pass suggest this combination is
a known source of friction in the Hono + Workers + Better Auth stack specifically — worth a
connectivity smoke test in S-2.

## 3. The email service

**Cloudflare's own Email Service now exists for arbitrary recipients** — new since the corpus's
earlier passes. developers.cloudflare.com/email-service (read 2026-09-23): **beta**, Workers Paid
plan, stated for exactly this use case — quoted: "Authentication flows (magic links, email
verification, two-factor authentication)." Pricing (fetched directly,
developers.cloudflare.com/email-service/platform/pricing/): **3,000 emails/month included**,
**$0.35/1,000** after. Domain onboarding **adds SPF, DKIM, DMARC and MX automatically** — quoted:
"Cloudflare adds the DNS records it needs automatically." Per-message limits (fetched directly):
5 MiB total, ≤32 attachments, ≤50 combined `to`+`cc`+`bcc`.

**Resend** (resend.com/pricing, fetched directly): free tier **3,000/month, 100/day cap**; paid
from $20/mo (50,000). Cloudflare's own docs publish a worked tutorial for sending with Resend from
a Worker — official-first-party evidence the combination is supported. **Postmark**
(postmarkapp.com/pricing, fetched directly): free tier **100/month, no overages** — too small to be
usable free. **Amazon SES** (aws.amazon.com/ses/pricing/, fetched directly): **$0.10/1,000**,
cheapest at volume, no native Cloudflare-Worker integration story found, heaviest setup of the
four.

**Ranking for this studio:** Cloudflare Email Service first (no new vendor, automatic DNS, exact
use case named in its own docs, beta status the one risk); Resend as the strongest fallback
(official Cloudflare tutorial, same-order free tier); SES cheapest at real scale but heaviest
setup; Postmark's 100/month free tier rules it out as a free option.

**General deliverability**, not vendor-specific: Google's own bulk-sender rules
(support.google.com/a/answer/81126, fetched directly): all senders should set up SPF or DKIM; 5,000+
messages/day requires **both plus DMARC**, DKIM key ≥1024 bits (2048 recommended), spam rate under
**0.30%**. The studio is nowhere near that volume, but Cloudflare Email Service sets up all three
automatically regardless.

**Arabic/RTL in email**, a general HTML-email fact, not a per-vendor one (search pass, multiple
sources including W3C's own `qa-html-dir` page): Gmail's renderer is reported to strip external and
`<style>`-block CSS, so RTL/Arabic styling needs **inline** style attributes on the text-bearing
elements, not `dir="rtl"` or a stylesheet alone. None of the four providers publish Arabic-specific
guidance.

## 4. Google sign-in's requirements

Name+email scopes (`openid`, `userinfo.email`, `userinfo.profile`) are **non-sensitive** (search
pass, 2026-09-23): *"If your app only requests a subset of basic user information through the
userinfo.email, userinfo.profile, and openid scopes, users don't need to be in a trusted tester
list."* Full verification (support.google.com/cloud/answer/13463073, fetched directly) is required
only for **sensitive or restricted** scopes — not needed for sign-in alone. Branding and lifting
the cap still need it: fetched directly (support.google.com/cloud/answer/10311615), *"In order for
your app name and/or logo to be displayed, you must submit your app for verification,"* and
"Homepage, Privacy Policy, [and] Authorized Domains... are required for all external production
apps." **The 100-user cap** (search-summary, support.google.com/cloud/answer/15549945): unverified
production apps are capped at 100 users, each consent expiring after 7 days, until verified. The
studio's existing privacy page and home page (live per T1-7) are what a consent-screen submission
needs — an administrative step, not a build task.

## 5. What holding accounts and people's writing obliges

**Not legal advice** — a lawyer licensed in the UAE and any active market should check the final
privacy notice, DPA and terms; this is the research to start from.

**Privacy notice contents**, GDPR Art. 13 (gdpr-info.eu, fetched directly 2026-09-23): a checklist
— controller identity/contact, DPO contact "where applicable," purposes and legal basis,
recipients, transfer details, **retention period or the criteria for it**, every data-subject right,
the right to lodge a complaint, whether providing data is required and the consequence if not, and
automated-decision-making disclosure (not applicable — ADR 0004's no-scoring rule).

**Lawful basis**, GDPR Art. 6(1) (fetched directly): account creation itself sits on **contract
necessity** ("processing is necessary for the performance of a contract... or in order to take
steps at the request of the data subject prior to entering into a contract"), not consent; consent
is the separate basis for anything not necessary to the service (e.g. marketing email).

**Deletion and portability.** Art. 17 erasure is already in the corpus via `holding-someone-elses-
unpublished-work.md` (UAE Art. 15's own erasure right). Art. 20 portability (fetched directly):
data "in a structured, commonly used and machine-readable format," only when processing rests on
consent or contract and is automated. The studio's existing hand-off/export surfaces already cover
the content side of this; the account fields (name, email) are the small remaining piece.

**Retention**, Art. 5(1)(e) (fetched directly): "kept... for no longer than is necessary for the
purposes" — **no numeric default exists**; the studio must state and justify its own period.

**Sub-processors**, Art. 28(2) (fetched directly): "The processor shall not engage another
processor without prior specific or general written authorisation of the controller," and must
inform the controller of changes, "giving the controller the opportunity to object." Cloudflare and
whichever email vendor is chosen (§3) are the studio's sub-processors and should be named.

**UK ICO — cookie consent for sign-in cookies.** Search pass 2026-09-23 (ico.org.uk's own PECR
cookie guidance, direct fetch 404'd, **search-summary only**): the "strictly necessary" exemption
names *"session cookies for login"* and states *"first-party session cookies for authentication
(but not persistent login cookies) are likely to be exempt from the consent requirement."* **Better
Auth's default session is a 7-day rolling cookie, not a browser-session-only one** — closer to the
"persistent login cookie" case the ICO's own wording treats as less clearly exempt. **Not settled
by this pass**; worth a direct legal read before assuming no banner is needed.

**UK ICO — privacy notice contents**, search pass (direct fetch 404'd, **search-summary only**):
the same Art. 13 shape, in language that must be "concise, transparent, intelligible... and...
clear and plain" — matching ADR 0222 §8's own writing rule.

**The UAE and Saudi Arabia.** UAE: already fully covered in `holding-someone-elses-unpublished-
work.md` §2.1–2.2, not re-fetched (against re-buying research); the load-bearing fact restated: the
federal PDPL states **no numeric breach clock**, and its Executive Regulations appeared still
unissued as of that pass (2026-09-03) — worth a fresh check, seven months on. **Saudi Arabia is new
to the corpus and could not be confirmed from SDAIA's own text — `sdaia.gov.sa` rejected every
fetch attempt this pass made (both the PDPL PDF and the authority's guidance pages).** Every Saudi
figure below is **search-summary only**: PDPL published 24 September 2021, full enforcement since
**14 September 2024**; subject-access requests answered within **30 days** (extendable for
"exceptional effort"); breach notification to SDAIA within **72 hours** (matching GDPR, unlike the
UAE's no-clock text); cross-border transfer (Art. 29) restricted to a closed list of permitted
purposes; fines up to **5,000,000 SAR (≈$1.33M) or 2% of annual revenue**, whichever is higher,
doubling on repeat. **Needs a direct read of SDAIA's own text before the studio relies on any of
these figures**, especially if it ever actively markets into Saudi Arabia.

**Terms of use.** Search pass (search-summary only, several SaaS-legal-template sources, trade
convention not law): three clauses converge — ownership stays with the person who made the content;
the provider's licence is limited to hosting/displaying "solely to provide and improve the
Service" (a narrower grant than sublicensable/broad use, which sources flag as a red flag that
"kills enterprise deals"); the licence ends when content is removed, except residual backup/legal
copies for a stated period. This matches ADR 0236 §1's own shape (the writer shares; the server can
read; the server does not thereby own).

## 6. Sign-in habits in the Middle East and North Africa

`optional-accounts-and-teams.md` §6 already called this thin: noon.com (fetched directly that
pass) is **email-first**; Careem (search-summary) is **phone-first**, with WhatsApp offered as a
named OTP fallback. This pass tried to add first-hand evidence and could not: a direct fetch of
noon.com itself timed out; no first-hand regional study measuring sign-in-*method* preference
specifically (as opposed to device/shopping behaviour) was located across Think with Google MENA,
GWI or Kantar's public material. A search-summary corroboration of Careem's own flow ("select
'Continue with mobile number'") adds no new evidence, only the exact wording. STC Pay's phone-first
onboarding is weak evidence here because it is a regulated fintech app with KYC duties a writing
tool does not have. **The finding stands unchanged: thin evidence, one first-party data point
against the phone-first assumption, nothing found this pass strengthens or weakens it either way.**
The studio's planned shape (Google + an emailed code, both email-anchored) is not contradicted by
either pass.

## 7. Sign in with Apple

Apple's App Store Review Guidelines, **4.8 Login Services** (developer.apple.com/app-store/review/
guidelines/, fetched directly 2026-09-23), verbatim: an app using "a third-party or social login
service... to set up or authenticate the user's primary account... must also offer as an equivalent
option another login service" that "limits data collection to the user's name and email address,"
"allows users to keep their email address private," and "does not collect interactions with your
app for advertising purposes without consent." The guideline does not name "Sign in with Apple" by
name, but it is Apple's own implementation of exactly those three properties and the option every
real app uses to satisfy the rule. **Trigger:** the moment a **native iOS app** offers Google
sign-in (already ADR 0236 §4's plan), and none of the guideline's five listed exceptions fits this
studio (not education/enterprise-only, not a third-party-service client, does use social login for
the primary account). This is a native-app-only obligation — it does not touch the web app or
S-2 through S-9.

## What could not be determined this pass

- Whether Better Auth's `deleteUser` cascades to linked `account`/`session` rows automatically —
  not stated on the fetched page.
- The exact literal default OAuth scope array Better Auth requests for Google sign-in — the fetched
  page did not quote it verbatim.
- Which of SPF/DKIM/DMARC Resend requires at verification time versus recommends afterward — its
  own domains-introduction page describes DMARC/BIMI as added trust steps without stating the
  verification-time minimum plainly.
- Any first-party SDAIA text for the Saudi PDPL — every fetch attempt to `sdaia.gov.sa` was
  rejected; every Saudi-specific figure in §5 is search-summary only.
- A first-hand regional (MENA) study measuring sign-in-method preference as its own question,
  distinct from device or shopping-behaviour studies.
- Whether the UAE's Executive Regulations (PDPL) have issued since the 2026-09-03 pass that first
  flagged them as still unissued — not re-checked this pass.
- A verbatim current-version number for Better Auth beyond the June 2026 security bulletin's
  1.6.14 — a search snippet claimed 1.7.5 but was not independently verified.

## Corrections kept visible

1. This pass expected a dedicated `docs/integrations/cloudflare-workers` page on better-auth.com;
   it returned HTTP 404. The Cloudflare-native shape is instead the built-in D1/Kysely support plus
   a third-party wrapper, not a first-party Cloudflare integration guide.
2. This pass expected the SDAIA source to be reachable the way the UAE's `uaelegislation.gov.ae`
   was for the earlier pass; it was not (every fetch rejected). The Saudi section is weaker
   evidence than the UAE section as a direct result, and is marked that way throughout rather than
   presented at equal confidence.
