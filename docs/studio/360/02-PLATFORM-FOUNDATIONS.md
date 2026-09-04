# Platform foundations — the shared setup, done once

**Written 2026-09-01.** The setup that is the same across all five accounts:
naming, account types, security, the Meta business layer, verification posture,
links, and the asset kit. Do this once; the per-platform files (03–07) then only
cover what is unique to each. Grounded in `research/R1`–`R3`.

---

## 1. One name, everywhere

- **Handle:** `@katibstudio` on every platform where it was available. Confirm the
  exact handle you actually registered on each and note any difference in that
  platform's setup file. Keep it identical wherever possible — one name is easier
  to find and to trust.
- **Display name:** `Katib Studio` everywhere.
- **The Arabic mark** (استديو الكاتب, owner decision D5) may join the display name
  or lockup once the owner approves it for public use. Not required for month 1.

## 2. Every account is a business account — not a personal one

| Platform | Account type to set | Why |
|---|---|---|
| Instagram | **Business** | Brand identity, insights, correct commercial-music posture. |
| Facebook | **Page** (New Pages Experience) | A Page is the brand entity; a profile is a person. |
| LinkedIn | **Company Page** | The brand posts as itself, no personal profile exposed. |
| X | **Professional** (free) | Category label, Profile Spotlights, analytics. |
| TikTok | **Business** | Link at zero followers, analytics, correct music library. |

Two account-type trades are real and accepted (stated so they are not a surprise):
Instagram Business restricts Reels audio to the ~14k-track Meta Sound Collection,
and TikTok Business is locked to the Commercial Music Library. Both are the
*legally correct* pool for brand content anyway, and Katib's clips are mostly
screen-capture that needs little or no music. Details in `03` and `07`.

## 3. Security baseline — do this on all five

- **Two-factor authentication on every account.** Prefer an **authenticator app**
  or a **hardware security key** over SMS (SIM-swap risk; on X, SMS is Premium-only
  regardless). **Save every account's backup codes** in the password manager.
- **Recovery email:** `hello@katibstudio.com` (the executed Google Workspace
  address) on all five, so recovery never depends on a personal inbox.
- **More than one admin** where the platform supports it — Facebook (two people
  with full access), LinkedIn (two Super Admins). A single lockout must never
  strand an account.
- **Never share passwords.** Add people through each platform's own access system
  (LinkedIn admin roles, Facebook Business Portfolio / Page access). Turn on login
  alerts; periodically review connected third-party apps and revoke unused ones.

## 4. The Meta business layer (Instagram + Facebook share this)

- **Accounts Center** links the Instagram account and the Facebook Page — required
  before any cross-posting.
- **Meta Business Suite** is the daily home: compose/schedule, a unified inbox
  (IG + FB DMs and comments), and organic insights.
- **Meta Business Manager / Business Portfolio** (`business.facebook.com/settings`)
  is the asset-and-people layer: add a second person's access without a password,
  and **require 2FA for everyone** in the portfolio.
- (A unified "Meta Account" was announced April 2026 and is still rolling out —
  re-check before writing process docs around it.)

## 5. Verification posture — defer paid badges in month 1

- **Meta Verified** (Instagram + Facebook) and **X gold (Premium Business, ~$200/mo)**
  are paid and **not justified for a brand-new brand** building a quiet archive.
  Defer; revisit at launch when there is real usage to support.
- **TikTok and LinkedIn** verification depend on notability/identity checks that
  are not available yet. Later goals, not month-1 tasks.
- Any service charging for a TikTok "verification" is a scam — the real badge is
  free and in-app.

## 6. Links — the front door is the site

- Every bio links to **`https://katibstudio.com`** (the site explains, then opens
  the app). Never link a bio straight to the app.
- On X and LinkedIn, external links in a post reduce reach — put the link in a
  **reply / first comment**, not the post body.
- **Consider a self-hosted `katibstudio.com/links` page** for the single-link
  platforms (Instagram, TikTok) instead of a third-party link-in-bio tool — it
  keeps everything on the studio's own domain (`14` §3.5, owner decision).

## 7. The shared asset kit (produce once, use everywhere)

Exact pixel specs are in `08-ASSET-SPECS.md`. The visual register is the archived
brand file (`_archive/.../04-BRAND.md` §6): **real interfaces only, serious and
premium, no emoji-cartoon**, and **the packet open on a phone is the hero image**.

Produce this set:
- **Avatar** — the square studio mark, one file, works cropped to a circle
  (used circular on IG/FB/X/TikTok, square-ish on LinkedIn).
- **Banners** — LinkedIn cover (1512×256), X header (1500×500), Facebook cover
  (851×315). Instagram and TikTok have no banner.
- **The intro carousel** (the first/pinned post, `09` §4) — real screenshots.
- **The product clips** — 9:16 screen-capture, reused on IG Reels + TikTok + FB.
- **Alt text and captions** are part of every asset (`11` §3).

**The identity is real and shipped now** — the provisional-letterform era is over
(§A14 CLOSED, ADR 0152, 2026-08-31). Use the real masters in the studio repo at
`brand/identity/` (symbol, wordmark/lockup, the shipped palette in both themes)
and the site's existing per-language **OG-card templates** for share images.
Do not commission or improvise a new mark — the studio already has one, verified
value-by-value against the product.

## 8. Order of operations

1. Do this file's shared setup (naming, security baseline, email, the Meta layer).
2. Produce the asset kit (`08`) and the copy kit (`09`).
3. Work through each platform's setup file (03–07).
4. Then begin the first-month calendar (`10`).
