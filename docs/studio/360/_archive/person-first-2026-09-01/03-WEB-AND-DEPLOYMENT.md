# Web and deployment — the corrected plan

_Workstream B of [the 360](01-THE-360-PLAN.md). This absorbs the ChatGPT draft's engineering — kept where sound, corrected where it broke the [equality standard](02-LANGUAGE-EQUALITY-STANDARD.md) or the facts. Everything here defers to that standard._

---

## 1. The two surfaces (kept from the draft — sound)

| Surface | Address | Purpose | Search |
|---|---|---|---|
| Public site | `katibstudio.com` | Explain, prove, publish the standard, carry the portfolio | indexed |
| Studio app | `app.katibstudio.com` | The shipped local-first studio | `noindex` |

`www.katibstudio.com` → permanent redirect to the apex. Registration stays at GoDaddy; authoritative DNS moves to Cloudflare at cutover. Two separate Cloudflare Workers (static assets) projects — `katib-web` and `katib-studio-app` — so a marketing deploy can never break the app and an app rollback never rolls back the site. Preview deployments per branch, `noindex` on all previews, production from a protected branch or release tag.

Platform choice stands as the draft argued: Workers static assets is free at this scale, gives custom domains, previews, versioned rollback, and a later server path (the return channel, when the one plan's dogfood proves it) without paying for a server now.

## 2. The public site — architecture under the equality law

**Framework:** Astro, static output. Astro's i18n routing supports exactly what the standard requires: `locales: ['en', 'ar']` with **no unprefixed default** (`prefixDefaultLocale: true` behavior — both languages live under their prefix; verify the current option name at build time against Astro's i18n docs).

**The staged launch (owner decision, 2026-08-28):** the launch release carries English content; the Arabic release follows as its own named unit, authored not translated. Everything in this section is built bilingual anyway — that is the standard's readiness rule: Arabic must later slot in with zero URL changes, zero new redirects, zero layout rework. English never takes the bare root, even while alone.

**Routing:**

- Every content page exists as `/ar/...` and `/en/...` (the `/ar/` tree filled by the Arabic release; the structure, routes, and machinery live from day one). No page ever exists at the bare root path.
- `/` is the **language gate**, handled at the edge in the `katib-web` Worker: read the `katib-lang` preference cookie if present, else `Accept-Language`; 302 to `/ar/` or `/en/`. During the English-only period it 302s everyone to `/en/` — the gate exists from the first deploy; the Arabic release edits its table, not its existence. The gate never traps: a visible language control sits on every page, switching to the *same page* in the other language and setting the cookie (during the English-only period it shows العربية with its honest status and date instead of vanishing). If negotiation finds neither language, serve a tiny static chooser page — two links of identical weight, each language named in itself (العربية / English), never flags.
- `hreflang` on every page: `ar` + `en` alternates pointing at each other, `x-default` pointing at `/` (the gate). Canonicals self-referencing per language version.
- Slugs: per the standard §3 — if English paths are readable words, Arabic paths are readable Arabic words. (Owner decision D4 in [10](10-OWNER-DECISIONS.md) with the tradeoffs; the default recommendation is real Arabic slugs.)

**Layout and type:**

- One layout, written entirely in CSS logical properties (`margin-inline-start`, `padding-block`, …), so `dir="rtl"` mirrors the whole site correctly. The repo's own corpus already staged the enforcement tool: Stylelint's built-in `property-layout-mappings` rule — use it on the site package from the first commit, which the app itself doesn't yet enjoy.
- The site wears the studio's own faces (the product is the brand): Newsreader for English editorial text, the chosen Arabic counterpart per [04-BRAND.md](04-BRAND.md) for Arabic editorial text, self-hosted with `font-display: swap`-or-better and preloads **for both scripts equally** — if the English hero font is preloaded, the Arabic hero font is preloaded.
- Per-script tuning is equality, not divergence: Arabic set slightly larger with more line-height at the same hierarchy level, because the scripts render differently at equal px. The standard §4 carries the details.

**Content system:** version-controlled content collections (Markdown/MDX), one entry per page **per language**, with frontmatter linking each page to its counterpart (`pairId`). The parity gate (below) walks these pairs mechanically.

**The parity gate — CI, not discipline:** a small build-time check in the site package, in the studio's own spirit (executable rules outlive written ones):
- every `pairId` resolves in both languages, or the build fails;
- every page has `lang`, `dir`, self-canonical, both hreflang alternates, title, description, and an OG image reference in its own language;
- the sitemap contains both versions of every public page;
- no hardcoded physical CSS properties (Stylelint);
- a route listed in neither language's collection cannot ship.

This is the "ships in both or ships in neither" rule made mechanical. It is the one piece of new *infrastructure* this plan adds over the draft, and it is cheap.

## 3. Launch information architecture (draft's IA, corrected)

Navigation (small, as the draft rightly insisted), shown here in both languages because that's how it ships:

| `/ar/…` | `/en/…` | Job |
|---|---|---|
| المنتج | product | The real journey: brief → continuous bilingual page → structure/timing → marks → versions/takes/cuts → packaging → hand-off. Organized by the writer's work, not internal feature names. |
| التسليم | handoff | What a recipient actually receives: one sanitized real packet, browsable, with provenance. The packet is the landing page's proof and this page's whole subject. |
| المعيار | standard | The studio's versioned, sourced standard for a complete bilingual video package. Assembled and adapted from real practice, never claimed as an invented industry standard. |
| عن الاستوديو | about | Who is responsible, the principles already visible in the product, what the studio deliberately does not do. |
| المساعدة | help | Start safely: storage, save/export/restore, offline, browsers, bilingual keyboards, data-loss steps. No sales language. |
| افتح الاستوديو | open studio | Primary action → `app.katibstudio.com`. |

Footer: privacy · terms · licenses · contact — all bilingual, same rule. Legal pages get review against the actual entity/jurisdiction before public launch (draft's gate, kept).

Add-only-when-real pages (draft's table, kept whole): notes/changelog/pricing/security/formats/work/status — each waits for its evidence. **Correction to the draft:** `/ar/...` does not belong in this "add when feasible" table, and it is not a page — it is half of every row above. Its content arrives as the named Arabic release (a sequence decision), landing into structure that was ready for it from the first deploy; it is never a capacity-permitting maybe.

## 4. The app surface (small remaining work — the draft overstated it)

Already shipped (verified in the repo, not assumed): PWA + storage persistence + automatic backups (ADRs 0111–0115) · `_headers`/`_redirects` deploy config, live-verified from the built bundle (ADR 0120) · LICENSE (§A15) · error boundary, bundle budget as a per-commit gate, code split (ADRs 0127–0131) · three-engine Playwright acceptance (ADR 0126) · bilingual hand-off filenames (ADR 0107).

Actually remaining before production HTTPS:

1. Remove the leftover `preconnect` hints to Google Fonts in `index.html` (fonts are already local; the hints are dead weight and a CSP complication).
2. CSP: authorize the inline first-paint theme script **by build-produced hash** — do not move it; it is a pinned cross-file contract (`firstPaintTheme.test.ts`, ADR 0034 addendum). The draft's "move it to an external file" would fight the shipped design for no gain.
3. `noindex` via both meta and `X-Robots-Tag` header on the app and all previews.
4. Service-worker update/rollback verified on the real HTTPS origin (the draft is right that this only proves out on the real origin).
5. The repo split (below) — recorded as out of scope in ADR 0116, scheduled here.
6. IndexedDB compatibility promise: a deploy must never silently strand existing local data; forward/backward migration tests before any schema change ships to the public origin (draft's point, kept — it aligns with the studio's data-safety ethos).

7. **The small-screen gate (owner decision, 2026-08-28) — BUILT 2026-08-29 (ADR 0150), gate green, pushed.** The threshold became the studio's own shipped compact bound (600px, `useCompactShell`, ADR 0110 — one breakpoint, one meaning; the earlier 768px suggestion is superseded). It is build-flag scoped: **the deployment's build command must set `VITE_SMALL_SCREEN_GATE=1`** — dev, tests, and the e2e bundle never see the wall, so the mobile build continues behind it. The noindex half also shipped (meta robots + `X-Robots-Tag` in `_headers`); read the response headers back on the first deploy to confirm the host honors `_headers`. This is an established, respectable pattern for desktop-class tools: Webflow's Designer gates below a minimum width with exactly this message, and Figma historically told phone visitors it was designed for larger screens (verify both current implementations during build and record them as the precedent citations — pattern well-known, exact current wording unverified this session). The rules that keep it honest: the notice states the real reason plainly (no "coming soon" theater unless a date exists); no half-working escape hatch — a broken-but-open mobile studio would spend the trust the gate exists to protect; the site's Help page states supported environments including this gate; and on phone-sized screens the site's "Open Studio" action says what will happen *before* the jump rather than letting the gate be a surprise. Gate copy in both languages: [05-COPY-DECK.md](05-COPY-DECK.md). The mobile build (ADR 0110) continues behind the gate on its own acceptance bar; the gate lifts when that bar is met — by decision, not by drift. When this lands in the repo it takes its own ADR recording the owner's launch-posture decision.

What the app surface does *not* need for launch: accounts, server, telemetry, error-reporting SDK. (Analytics posture is owner decision D7; the recommended default stays zero app telemetry.)

**And the site is the opposite case — fully responsive, deliberately.** The marketing site is new-built static content; mobile-friendly costs nearly nothing there, and it is where the campaign's traffic actually lands (social clicks are overwhelmingly phones, and the product's own thesis is that the *packet* opens on a phone). Gating the site would amputate the campaign. The split is clean: the site meets people where they are; the app asks for the screen the work deserves — and says so honestly.

## 5. The production repository (draft's plan, kept, with the real-world wrinkles named)

Create a private, Katib-only repository from a clean checkpoint, preserving history — the one plan flagged why: the current repo would fail a first technical glance (legacy `app/`, recovery zips, evidence archives). The split is also a portfolio act: this repo, cleaned, is the agentic-development proof (see [09](09-PORTFOLIO.md)).

```
katib-studio/
  apps/web/          # Astro public site (new)
  apps/studio/       # the shipped PWA (moved with history)
  packages/core/     # as-is (already cleanly extracted, dependency-free)
  packages/packs/    # as-is
  packages/ui/       # as-is
  docs/studio/       # the records — they move WITH the code; they are part of the product
  wrangler.web.jsonc
  wrangler.studio.jsonc
```

Wrinkles the draft couldn't see:
- The working tree currently carries an in-flight unit (packaging/deliverables + an ADR 0024 addendum). The checkpoint waits for the owner-review queue to land — "let the current active work reach an explicit clean checkpoint" (draft) means *after* the live register rows close, not mid-queue.
- `git filter-repo` (or a subtree split) to carry `apps/studio` + `packages` + `docs/studio` history while dropping the legacy `app/`, archives, and zips. Verify the full gate from a fresh clone of the *new* repo before it becomes the deploy source.
- Pin pnpm + Node versions; generate dependency/font license notices (the fonts are OFL — the license texts must ship, as the one plan noted).
- Decide D9 (which owner-controlled account hosts it) first; the deploy connection follows the repo.

## 6. Domain, DNS, email (draft's design — kept nearly verbatim, it was right)

Cutover: inventory and export the complete GoDaddy zone first (including inactive-looking records) → recreate in a Cloudflare zone on an owner-controlled account with 2FA + stored recovery codes → verify both Workers on preview URLs → then, and only then, change nameservers at GoDaddy → verify apex/`www`/`app` from multiple networks → DNSSEC only after the zone is stable, via the supported sequence → domain lock + auto-renew stay on. The current GoDaddy template disappears at cutover and needs no editing before it.

Email: a real mailbox provider (Google Workspace / Fastmail / Proton — D8), `hello@katibstudio.com` as the public address, SPF + DKIM + DMARC verified before any launch mail. No contact form at launch (fewer failure and consent modes; a visible address is more honest anyway). **Addition the draft missed:** any email a human receives from the studio — replies, and any future templated mail — follows the equality standard: answered in the language it arrived in, and templates authored RTL-correctly for Arabic (RTL email rendering is notoriously fragile; test in real clients before any template ships).

## 7. Security & privacy posture (draft, kept, with the app correction)

Headers per surface: CSP (built from *verified* runtime behavior — after the font hints are removed and the theme script is hashed), HSTS once HTTPS is stable (no preload at first launch), `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, `frame-ancestors`, `X-Robots-Tag: noindex` on app + previews. The app's `_headers` file already exists — extend, don't reinvent.

Privacy baseline, unchanged: no behavioral analytics or replay in the app, no ad pixels anywhere, optional Cloudflare Web Analytics on the public site only if the owner approves (D7), disclosed in plain language on the privacy page — in both languages, reviewed with the same care. Never claim "nothing leaves your device" without testing every production request; the claim ledger covers privacy claims too.

## 8. Verification before launch (draft's list + the equality additions)

Everything in the draft's phase-4 list stands (fresh-browser persistence/export/restore/PWA/offline/update/rollback; links, metadata, sitemaps, status codes; headers and CSP; outbound-request inventory; packet opened on a device with nothing installed; performance on production-like origins; dependency/secret/license checks). Added by the standard — the structural items bind the launch release; the Arabic-content items are the **Arabic release's own gate**, run when it ships:

- The **parity gate** green across the whole site.
- The full site read, page by page, **in Arabic, by you** — as authored text, not as a translation check.
- RTL visual pass on real devices: mirrored layout, mixed-direction lines, Arabic numerals policy applied consistently.
- Screen-reader smoke in both languages (VoiceOver reads the Arabic pages with Arabic pronunciation — `lang` attributes proven, not assumed).
- Both hero fonts' loading behavior measured on a throttled connection (no flash-of-fallback asymmetry where English paints branded and Arabic paints system).
- Social-share debuggers checked for **both** languages' pages — Arabic titles/descriptions render correctly, OG images per language.
- Search Console: both language trees verified and submitted.
- Performance budgets: the draft's Core Web Vitals targets (LCP ≤ 2.5s, INP ≤ 200ms, CLS ≤ 0.1 at p75) apply to `/ar/` pages and `/en/` pages *separately* — an equality budget, since Arabic pages carry a different font payload.

## 9. Rollback (draft, kept)

Application rollback first (promote the previous Worker version per surface), content revert second, DNS only if the zone itself fails. Keep before launch: last known-good version IDs for both surfaces, the release tag and build logs, the exported GoDaddy zone, the Cloudflare zone export, recovery codes stored outside the browser, and the one-page incident note naming who can change DNS and who can deploy (both are you — write it anyway; future-you at 2am is a different person).

## 10. Phases and exit gates — summary

| Phase | Work | Exit gate |
|---|---|---|
| 0 | Owner decisions ([10](10-OWNER-DECISIONS.md)), handles, MOET search | No unanswered architecture-changing decision |
| 1 | Clean checkpoint → repo split → fresh-clone gate → pinned toolchain → license notices | Fresh clone: install → test → build, green |
| 2 | Astro site under the equality standard from commit one; both Workers; headers; previews; parity gate in CI | Both surfaces on preview HTTPS; parity gate green |
| 3 | Evidence: sanitized proof project + packet, screenshots (Arabic-work and English-work captures both — the product's proof is bilingual regardless), claim ledger, data-flow inventory; English copy authored | No placeholder, no unproven claim; parity gate green in readiness mode |
| 4 | Full verification (§8, structural items) | Release report names the exact deployable commit; zero open blockers |
| 5 | DNS cutover (§6), immutable tag, sitemaps, search properties | Independent multi-network verification; tested rollback |
| 5b | **The Arabic release** — the `/ar/` tree authored by the owner, its own §8 gate (native read, RTL visual pass, Arabic screen-reader smoke, Arabic share cards), parity gate flipped to parity mode | Zero URL changes, zero new redirects, zero layout rework — proof the structure was ready; both trees live |
| 6 | Operate: monthly dependency/browser review, quarterly claims/privacy/standard review, one restore + one rollback drill per cycle — and the parity gate in parity mode on every release, forever | — |

The campaign ([07](07-SOCIAL-CAMPAIGN.md)) runs through all phases; it never waits for phase 5.
