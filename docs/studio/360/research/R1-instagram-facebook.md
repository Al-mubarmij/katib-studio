# R1 — Instagram + Facebook (Meta pair): Setup and Content Standards, 2026

**Status: COMPLETE.**

## Summary

Instagram and Facebook are run through the same backend (Meta Accounts Center / Business Suite / Business Manager), but each platform's public profile and content rules are distinct. For Katib Studio — a brand account, not a personal creator — the right setup is: **Instagram Business account** (not Creator; the account represents a company, and the music-library restriction that comes with Business is a real but acceptable cost for a software brand's Reels), and a **Facebook Page** created from a personal profile but managed with Facebook's newer "Page access" / "Task access" model rather than the retired Page-roles system, both linked through **Meta Business Suite** for day-to-day posting/inbox and, once more than one Page or ad account is involved, **Meta Business Manager** (business.facebook.com/settings, now labeled "Business Portfolio" in places) for asset and people management. Hard numbers worth remembering: Instagram bio caps at 150 characters, up to 5 external links in bio (no follower minimum), up to 20 carousel slides in-app (10 via third-party schedulers, a Meta API limit not an Instagram one), Reels recommended at 1080×1920 (9:16), and Instagram hashtags were capped platform-wide at **5 per post/Reel** in a Dec 19, 2025 change — a significant, very recent rule that overrides older "use up to 30" advice. Facebook's own Help Center (fetched directly, in Arabic locale) confirms Page profile pictures at 320×320 px and cover photos uploaded at **851×315 px** — a number that differs from the widely-blogged "820×312 display size" figure; 851×315 is Meta's own current upload target and is the one to build to. Meta Verified pricing could not be pinned to one authoritative number — secondary sources disagree with each other on the exact business tiers — so treat any price quoted below as directional only and verify at checkout before quoting it externally.

## Sources & dates note

All claims below are tagged with a source name, URL, and access date (2026-09-01 unless noted). Where a claim comes straight from an official Meta/Instagram/Facebook Help Center page — confirmed by directly fetching the page content, not just a search snippet — it is marked **[OFFICIAL, fetched]**. Several Meta Help Center pages could not be rendered by this session's fetch tool (they returned only a page title, no body — apparently client-side-rendered and blocked to the fetcher) or currently 404 without a working mirror; those numbers are corroborated instead across multiple independent 2025–2026 secondary sources (Sprout Social, Buffer, Hootsuite, Later, Sendible, and others) and marked **[secondary, corroborated]** with a confidence level. A useful trick that did work for several Facebook Help Center articles: the same numeric help article ID resolves at `messenger.com/help/<id>` and sometimes renders server-side where `facebook.com/help/<id>` does not — those fetches are marked **[OFFICIAL, fetched via messenger.com mirror]**. Anything not independently confirmed is marked **UNVERIFIED — could not confirm**. Confidence (high/medium/low) is stated for volatile items (prices, algorithm behavior, very recent feature rollouts).

---

# PART 1 — INSTAGRAM

## 1A. Public profile

| Field | Current spec | Source / confidence |
|---|---|---|
| Username | Up to 30 characters; letters, numbers, periods, underscores only (no spaces, no other symbols) | [secondary, corroborated across ~8 independent 2026 sources] high confidence. Direct fetch of `help.instagram.com` bio/profile articles returned empty bodies (client-rendered, blocked to fetch tool) — could not confirm word-for-word against the primary page. |
| Display name | Up to 30 characters; can include spaces/most special characters; **can only be changed twice within a 14-day period** (this cooldown applies to display name, not username) | [secondary, corroborated] medium-high confidence — https://www.handlegrab.com/instagram/how-to-change-instagram-username (2026) |
| Username changes | No cooldown on the username itself — can be changed repeatedly; the old handle is held for ~14 days (so you can revert) before it's released to others | [secondary, corroborated] medium confidence |
| Bio | 150 characters max, counting letters, numbers, emoji, punctuation and spaces. Stable since 2016; applies identically to Personal, Business and Creator accounts | [secondary, corroborated across ~10 independent 2026 sources, unanimous] — treated as high confidence despite not being fetchable from the primary page directly |
| Category / professional label | A label shown directly under the name on the profile. **Only available on Business and Creator accounts** (Personal accounts show no category). Choose from 1,500+ categories. Can be hidden via Profile Display → Public Business Information (owner can toggle category + contact info visibility) | [secondary, corroborated] + official Meta Business Help Center article exists at facebook.com/business/help/529483457260403 (title confirmed, body not renderable by fetch tool) — medium-high confidence |
| External links (bio) | Up to **5 links** in the bio, available to Personal, Creator and Business accounts alike — **no follower-count minimum** (unlike TikTok). Only the first link shows natively on the profile; a "link" icon expands the rest in a small menu when tapped | [secondary, corroborated, multiple 2026 sources] high confidence |
| Stories "link" sticker | Available to **all accounts regardless of follower count** since Meta removed the old 10,000-follower "swipe up" gate in October 2021 — still true in 2026. One link sticker per Story frame | [secondary, corroborated] high confidence |
| Pinned posts | Maximum **3** posts/Reels pinned at the top of the grid, shown in a single row above the chronological grid. Instagram separately rolled out full grid reordering in June 2026, but the pin cap stayed at 3 | [secondary, corroborated] medium-high confidence |
| Profile photo | Stored at 320×320 px; **displayed** at different sizes across the app — 150×150 on the profile page, 110×110 next to feed posts, as small as 32×32 in comments/notifications. Design for the largest (320×320) and keep the subject centered since it renders as a circle everywhere | [secondary, corroborated] high confidence |
| Story Highlights cover | Upload at 1080×1920 px (9:16, same canvas as a Story), but the highlight icon is a **circle showing only the center ~720×720 px** — design any text/logo within that center square or it will be cropped by the circular mask | [secondary, corroborated] medium-high confidence |
| Does "professional" (Business/Creator) change what's public? | Yes — professional accounts additionally show: the category label, a contact/action button row (email, call, directions — mainly relevant to Business), and unlock Insights/Ads for the OWNER (not shown to visitors). Personal accounts show none of this | [secondary, corroborated] high confidence |

## 1B. Private / account setup

**Account type decision — Business vs Creator vs Personal**

| | Business | Creator | Personal |
|---|---|---|---|
| Intended for | Brands, agencies, companies selling something | Influencers, artists, individual personal brands | Anyone, no promotional intent |
| Analytics (Insights) | Yes | Yes | No |
| Ads / boosting | Yes | Yes | No |
| Scheduling (native + 3rd-party) | Yes | Yes | No |
| Bio links (5) / link sticker | Yes | Yes | Yes (link sticker only, no bio links) |
| Shopping / product tags | Yes | No | No |
| Physical address + phone/booking contact buttons | Yes | Limited | No |
| Music library for Reels/Stories | **Restricted to the Meta Sound Collection** — roughly 14,000 tracks explicitly cleared for commercial/business use. Even songs visibly available in-app to a Business account are **not** licensed for commercial use if pulled from outside that collection | **Full trending music library** | Full library (non-commercial use only) |
| Creator Marketplace, Subscriptions, Live Badges | No | Yes | No |

Sources: [secondary, corroborated across ~10 2026 comparison guides] high confidence on the account-type feature split; the music-licensing point is corroborated by 4 independent sources including a law-focused one (sriplaw.com) — medium-high confidence, and it is the one item in this table that is a genuine, non-obvious cost, not a formality: using popular in-app tracks on a Business account can create real copyright exposure even though the app lets you pick the song.

**Recommendation for Katib Studio: Business account.** Katib Studio is explicitly a brand/company account, not a founder-as-creator persona — Business is the category Meta itself defines for "brands, agencies, and companies selling something," which matches the studio's own stated identity (deliberately not personality-led). Business and Creator are functionally tied on analytics, ads and scheduling, so there's no capability lost by not choosing Creator. The one real cost to name honestly: Business restricts Reels/Stories audio to the smaller, commercially-cleared Meta Sound Collection, which can modestly reduce trending-audio-driven discovery compared to a Creator account's full library. For a software product whose Reels are more likely product walkthroughs than trend-chasing lifestyle content, that's an acceptable trade — but it is a real one, not "no difference," and should be revisited if the content strategy later leans on trending-audio formats.

**Switching:** account type can be changed at any time without losing followers or content history. [secondary, corroborated]

**Two-factor authentication:** Instagram offers three methods — SMS text, authenticator app (recommended), or WhatsApp. Set up via Accounts Center (profile icon → menu → Accounts Center → Password and Security → Two-factor authentication). Save backup codes when enabling. [secondary, corroborated across multiple 2025–2026 guides] high confidence on mechanism; exact menu wording may drift with UI updates.

**Verification (Meta Verified):** paid subscription giving a verified badge, account impersonation protection (Meta actively removes accounts impersonating you), and direct customer support. See the shared Meta-layer section below for pricing — **sources conflict on exact business-tier prices; treat any number as directional, not quotable, until confirmed at meta.com/meta-verified checkout.**

**Analytics (Instagram Insights):** free for professional (Business/Creator) accounts. Shows content impressions/views, unique accounts reached, follower growth, follower demographics (location, age, gender), peak activity times, and per-post/Reel/Story actions including saves and shares. Custom date ranges up to 90 days. Ad performance/spend also surfaces here for accounts running ads. **[OFFICIAL, fetched via messenger.com mirror of facebook.com/business/help/788388387972460]** — high confidence, content confirmed directly from Meta's own help article (Arabic locale, translated).

**DM controls:** Settings → Privacy → Messages → "Allow message requests from" can be set to "No one" or "Your followers on Instagram" to block cold DMs entirely from non-followers. Separately, "Hide message requests" under Hidden Words auto-filters likely-spam requests. Business accounts have the same controls as personal — DMs can't be fully disabled, and turning them off is generally not advised for a brand since inbound inquiries/partnership requests often arrive there. [secondary, corroborated] medium-high confidence.

**Comment moderation:** Privacy → Hidden Words → "Hide Comments" (on by default) auto-filters comments containing offensive terms; "Manage Custom Words and Phrases" lets you add your own keyword/phrase/emoji/hashtag blocklist. A separate "Advanced comment filtering" toggle (off by default) catches obfuscated spam/hate-speech variants (e.g., leetspeak). Business accounts additionally get bulk comment management and the ability to assign multiple moderators with different permission levels. Limitation worth flagging honestly: keyword filters match literal text and reportedly catch only a fraction of 2026-era spam that uses creative evasion (symbol substitution, emoji strings) — this is a real gap, not a solved problem. [secondary, corroborated] medium confidence on the "roughly 30%" catch-rate figure specifically (single-source stat, not independently corroborated) — flagged **UNVERIFIED — could not confirm the exact percentage**, though the general limitation (literal-match filters miss obfuscated spam) is corroborated by multiple sources.

## 1C. Content best practices (2026)

**Formats, dimensions, limits**

| Format | Dimensions / ratio | Length | Notes |
|---|---|---|---|
| Reels | 1080×1920 px, 9:16 | In-app camera: most accounts capped at 90 sec (some still see the older cap, a gradual rollout per multiple sources); camera-roll upload: up to 20 minutes. **Instagram itself states Reels over 3 minutes are not recommended to new (non-follower) audiences** — the 20-minute ceiling exists but hurts discovery | Cover image also 1080×1920 |
| Feed — single image | 1080×1080 (square, 1:1), 1080×1350 (portrait, 4:5, generally best mobile engagement), 1080×566 (landscape, 1.91:1) | n/a | The **first slide's aspect ratio sets the crop for the whole carousel** if used as slide 1 |
| Feed — carousel | Same per-slide ratios as above | Up to **20 photos/videos** natively in the Instagram app (doubled from the old 10-slide cap). Third-party scheduling tools remain capped at **10 slides** — that is a Meta Graph API limit, not an Instagram app limit | [secondary, corroborated across ~8 sources] high confidence |
| Feed — video (non-Reel) | Mobile upload: up to 15 min; desktop/browser or scheduler upload: up to 60 min | Feed videos get materially less organic reach than Reels; treat as archival/long-form, not a discovery format | Some source disagreement on the mobile figure (10 vs 15 min reported) — medium confidence on the exact mobile number, high confidence on the "60 min via desktop" ceiling |
| Stories | 1080×1920, 9:16 | Standard Story duration | UI covers roughly the top ~220–250 px (profile/username/timestamp) and bottom ~220–250 px (reply bar/stickers) — keep faces, text, CTAs and product details inside a **center safe zone of roughly 1080×1480 px**. One 2026-specific new risk: some viewers render AI live captions across the bottom ~15% of the screen — avoid burning in your own subtitles there if you can't confirm placement |

**What the algorithm currently rewards (per Meta/Instagram leadership statements and platform documentation, 2026)**

- Instagram has moved away from describing itself as having one algorithm — it now runs **separate ranking systems per surface** (Feed, Stories, Reels, Explore each rank independently).
- For Reels specifically, Instagram's own head (Adam Mosseri) has named **watch time / completion rate** as the top-weighted signal — a Reel watched to completion by fewer people outperforms one that gets many 3-second drop-offs. **Sends (DM shares)** are reported to carry roughly 3–5x the ranking weight of a like when Instagram is deciding whether to push content to new audiences. [secondary, corroborated across multiple 2026 sources citing Mosseri statements] medium-high confidence on the directional claim (watch time and shares outweigh likes); the specific "3–5x" multiplier is **UNVERIFIED — could not confirm against an official Meta source**, treat as a secondary estimate only.
- Saves and shares are consistently described (across Meta's own creator-facing guidance and secondary sources) as stronger signals than likes for reach — consistent with the "sends" point above.
- **Hashtags do not drive reach.** Mosseri has stated directly and repeatedly that hashtags help Instagram understand *what a post is about* (useful for search/categorization) but are "just not an important thing for reach." This is a direct quote attributed to Mosseri and is corroborated by multiple 2025–2026 sources.
- **Hashtag limit change — this is recent and consequential:** on **December 19, 2025**, Instagram's official @Creators account announced that posts and Reels are capped at **5 hashtags**, platform-enforced (extra tags beyond 5 are simply ignored, not just deprioritized), applying across caption and first-comment placement combined (splitting hashtags between caption and comment does not grant extra slots). This replaces the old "up to 30" guidance that a lot of older content still repeats. [secondary, corroborated across ~6 independent sources including a named platform announcement] medium-high confidence — this is new enough (about 8 months old at the time of this research) that it's worth double-checking against Instagram's in-app guidance before publishing, since UI copy can lag policy.

**Cadence for a brand starting from zero**

- Feed posts + Reels combined: **3–5 times per week** is the commonly recommended range for a growing brand account.
- Stories: **2–3 per day** to stay visible without over-posting.
- If forced to choose one format to prioritize, Reels currently get the most organic reach.
- Quality over volume is the repeated theme across 2026 guidance — several sources explicitly warn that a high-volume, lower-quality cadence underperforms a smaller number of strong posts, because per-surface ranking increasingly weights engagement depth (watch time, saves, sends) over raw post count.
- [secondary, corroborated across ~6 sources] medium confidence — cadence guidance is inherently a best-practice consensus, not a platform-stated rule, so treat as directional.

---

# PART 2 — FACEBOOK

## 2A. Public profile

| Field | Current spec | Source / confidence |
|---|---|---|
| Page name | Must be simple, specific, and grammatically correct (Meta's own example: "Hungry Bear Coffee," not a slogan). **Cannot** include: offensive terms/rights-infringing phrases; the word "Official" unless it truly is the official page of that brand/place/org/person; ALL CAPS (except real abbreviations); symbols/unnecessary punctuation (e.g. ®); descriptions or taglines (Meta's own bad example: "best café – we serve the best coffee in town"); any form of "Facebook" or "Meta" branding; and cannot be *solely* a generic single word (e.g. "pizza") or a bare geographic location (e.g. "New York") — though a genuinely location-tied org name is fine | **[OFFICIAL, fetched via messenger.com/help/519912414718764 mirror]** — this is Meta's own guidelines page, confirmed word-for-word (translated from Arabic locale). High confidence on the rules; the page did **not** state a numeric character limit — the commonly cited "50 characters" figure is **[secondary only]**, medium confidence, could not verify against the primary page |
| Page username / vanity URL | Alphanumeric characters + periods only; no generic terms or extensions like ".com"/".net"; minimum 5 characters; one username per Page; cannot already be in use or infringe a trademark; can only be **changed once** and cannot be transferred | [secondary, corroborated across ~8 sources] medium-high confidence — could not confirm directly against a fetchable official page (the specific vanity-URL help article returned "page not available" via both facebook.com and messenger.com mirrors) |
| Category | Chosen at Page creation; Meta states the category you pick "provides unique features" (i.e., gates which fields/CTA options appear). **You can add up to 3 additional categories after setup** | **[OFFICIAL, fetched via messenger.com/help/1968057156746246 mirror]** high confidence |
| About / intro fields | Description/bio (Meta recommends one to two sentences), address, business hours, contact email, phone number, website, price range, service area, and links to your other social profiles. Only the **first 155 characters** of the About description show before a "See More" link, so lead with the essential line | [secondary, corroborated] medium-high confidence; the "up to 3 categories" and "personal-profile-required" parts of this row are officially confirmed (see above), the 155-character detail and full field list are secondary-only |
| CTA / action button | Facebook confirms (officially) the mechanism — Page → Options → Add/Edit action button → select one → Next — but the actual button list is rendered dynamically in-app, not enumerated in the help article itself. The commonly cited current option set (cross-corroborated across independent guides): Book Now, Call Now, Contact Us, Send Message, Send WhatsApp Message, Send Email, Learn More, Sign Up, Shop Now, Start Order, View Gift Card, Use App, Play Game, Watch Video, Follow | **[OFFICIAL mechanism confirmed]** via facebook.com/help/977869848936797 and its messenger.com mirror (both fetched directly — page describes the flow but not the list); **[secondary, corroborated]** for the actual button list, medium-high confidence |
| Cover photo | **Upload at 851×315 px**, sRGB JPG, under 100 KB for fast loading, minimum 400×150 px, roughly 2.4:1 aspect ratio | **[OFFICIAL, fetched via messenger.com/help/125379114252045 mirror]** — this is Meta's own current number. **Important discrepancy to flag:** most 2026 blog posts instead quote "820×312 px desktop display / 640×360 px mobile display" as the cover-photo spec — that figure describes an older *display* convention, not Meta's current *upload* recommendation. Build to **851×315**, Meta's own stated number, and treat the 820×312 figure as legacy/secondary. |
| Profile picture | **320×320 px**, displays as a circle | **[OFFICIAL, fetched via same mirror as above]** high confidence — same number Instagram uses for its own profile photo |
| Safe zone (cover photo) | Mobile crops roughly 90 px from each side per secondary sources — keep logos/text centered within roughly the middle 640×312 px of the canvas. The profile picture overlaps the cover photo's bottom-left corner (roughly 96 px in from the left/bottom edges on desktop) — keep that corner clear of anything that must be seen | [secondary, corroborated] medium confidence — not confirmed against an official pixel-exact safe-zone statement, but consistent across multiple independent sources and consistent with the official 851×315 upload size |
| Page vs. personal profile | A Page **requires a personal profile/Meta account to create and manage** — confirmed directly from Meta ("You need a personal profile to create a page") — but the personal profile's own information stays private and is never shown on the Page unless the owner explicitly shares it. Under the "New Pages Experience," the Page is managed as its own switchable identity (not from inside the personal profile the way classic Pages worked) — you now explicitly switch into "acting as the Page" | **[OFFICIAL, fetched via messenger.com/help/1968057156746246 mirror]** for the personal-profile requirement + privacy separation; **[secondary, corroborated]** for the New Pages Experience switching mechanic |

## 2B. Private / account setup

**Setting up the Page:** created from a personal profile → choose Page name and a category (add up to 3 more categories later) → add a short bio/description, cover and profile images, contact details, and hours if there's a physical location → Meta's own guidance closes with "maintain regular activity" (post consistently, engage, check Insights). **[OFFICIAL, fetched]**

**Page access model — "New Pages Experience" replaced classic Page Roles.** The old Admin/Editor/Moderator/Advertiser/Analyst role system is retired. The current model has two tracks:

- **Facebook access** — lets someone switch into the Page's own identity and manage it directly on Facebook (posting, messaging, commenting as the Page). Two levels:
  - *Full control*: everything, including changing Page settings, adding/removing other people's access, running ads, and deleting the Page.
  - *Partial control*: same day-to-day capabilities minus settings changes and managing others' access.
- **Task access** — for people who only need to work through Meta's separate tools (Business Suite, Ads Manager, Creator Studio). They can create/manage content, ads, and messages, and view Insights, but **cannot switch into the Page's identity on Facebook itself** and cannot touch settings.
- A Page must always retain **at least one person with full Facebook access**, or it can't stay active.

**[OFFICIAL, fetched directly from facebook.com/help/289207354498410]** — this page rendered its full body content directly (unusual among the pages tried; most needed the messenger.com mirror or returned nothing). High confidence.

**Meta Business Suite vs. Meta Business Manager vs. Accounts Center — what each is and when a brand needs which:**

- **Meta Business Suite** is the day-to-day dashboard: unified content composer/scheduler, unified inbox (Page + Instagram DMs and comments together), and an Insights overview blending both platforms' *organic* performance. This is the right home base for a small brand team running its own content.
- **Meta Business Manager** (older name; current UI increasingly labels the same layer "Business Portfolio," business settings, or asset/Page-specific permission screens, all under `business.facebook.com/settings`) is the **asset and access management layer**: Pages, ad accounts, catalogs, pixels, people/partner access, and payment settings live here. This is what you need once there's more than one Page/ad account, or once outside collaborators (an agency, a freelancer) need scoped access without ever seeing a password. For a single-Page, single-IG brand run by one or two people, Business Suite alone may be sufficient day to day, but Business Manager/Business Portfolio is still where you'd add a second person's access cleanly.
- **Accounts Center** (the in-app "Settings → Accounts Center" on both Facebook and Instagram) is what actually **links** a Facebook Page/profile and an Instagram account together — it's also where cross-posting, some shared-login behavior, and (per Meta's April 23, 2026 announcement) an evolving unified **"Meta Account"** live, which is described as unifying Facebook, Instagram and connected devices under one account/passkey going forward. Treat this as a live migration in progress through 2026, not a finished, stable feature — re-check before building process docs around it.

[secondary, corroborated across ~8 sources for the Suite-vs-Manager distinction, cross-checked against Meta's own naming-drift note] medium-high confidence on the functional split; **medium** confidence specifically on the "Meta Account" unification timeline, since it's a very recent (April 2026) announcement still rolling out.

**Adding people without sharing passwords:** through Business Manager/Business Portfolio (`business.facebook.com/settings` → People), a Page owner assigns access to someone's *own* Facebook account by name — no password is ever shared. The same is true of the Page-level "Facebook access"/"Task access" invite flow described above. [secondary, corroborated + consistent with the officially-confirmed access model] high confidence on the general mechanism.

**Security — 2FA and account hardening:**

- Facebook 2FA methods: SMS text, authenticator app, or a physical security key (most secure of the three, at the cost of needing a physical device). Set up via Accounts Center → Password and Security → Two-factor authentication. **[OFFICIAL mechanism partially confirmed]** (via facebook.com/help/148233965247823, title/topic confirmed by search, body not independently re-fetched) + [secondary, corroborated].
- A Business Portfolio owner can **require 2FA for everyone with access** to the portfolio — a real official feature (facebook.com/business/help/280940009201586) — worth turning on for a brand account with more than one admin.
- Login alerts: enable notifications for logins from unrecognized devices/browsers (Settings → Security and Login).
- **"Trusted Contacts" account-recovery feature: reported as discontinued.** Older security guides still describe designating 3–5 friends to help you recover a locked account; multiple 2022-era sources describe Meta phasing this out, and a 2026-dated source treats it as already gone, recommending **Facebook Protect** (available to Page admins and higher-visibility accounts) and standard 2FA/updated contact info instead. Source dates on this are inconsistent enough that the exact discontinuation date is **UNVERIFIED — could not confirm precisely**, but the direction (Trusted Contacts is being retired in favor of Facebook Protect + 2FA) is corroborated by multiple sources and should be treated as the current guidance.
- General hardening recommendation for a brand Page: at least **two people with full Facebook access** (business continuity if one account is compromised or lost), 2FA required on the Business Portfolio, and routine review of who holds access (a stale collaborator with lingering access is a common, avoidable exposure).

**Verification:** see Meta Verified in the shared section below — it applies identically to Facebook Pages, Instagram accounts, and WhatsApp, but Meta **bills per asset**, so verifying a Page and an Instagram account is two separate subscriptions, not one bundled purchase. Beyond the paid badge, **UNVERIFIED — could not confirm** whether a free "Confirmed"/grey-badge identity-verification step still exists for Pages in 2026 as a non-paid option; do not assume one exists without checking the live Page settings.

**Analytics:** Facebook Page Insights (native, or via Business Suite) reports **all** reach and engagement — organic *and* paid — and leans toward click-based signals (link clicks, CTR, outbound clicks). This is a real, confirmed difference from Meta Business Suite's own "Insights Overview," which **[per a support-documentation source, corroborated]** only reports *organic* reach/engagement — so the same brand's numbers will read differently depending on which of the two dashboards is open, and that's expected behavior, not a bug. [secondary, corroborated across ~4 sources including one analytics-tooling support doc] medium-high confidence.

## 2C. Content best practices (2026)

**Formats, dimensions, limits**

| Format | Dimensions / ratio | Length | Notes |
|---|---|---|---|
| Reels | Recommended 1080×1920 (9:16), minimum 720×1280; minimum acceptable aspect ratio 4:5 | Up to 90 sec; 15–60 sec reported as the best-performing range | 30fps+, MP4/MOV, H.264 preferred. One source notes that since a June 2025 change, Facebook now routes essentially all uploaded video through the Reels surface with no hard format cap — **UNVERIFIED — could not fully confirm this structural claim against an official Meta statement**, treat as a plausible but unconfirmed platform-consolidation trend, medium confidence |
| Feed video | Vertical: 1080×1920 (9:16); landscape: 1920×1080 (16:9) | Up to **240 minutes**, far longer than Instagram's own feed-video ceiling | 4 GB file size limit; MP4, H.264 + AAC audio for best cross-placement compatibility |
| Feed image (single) | 1080×1350 (4:5 portrait) generally best for mobile engagement; 1080×1080 (1:1 square) fully supported | n/a | 1200×630 (1.91:1) is a **different** spec — that's the Open Graph link-preview image size, not a native photo-post size; don't conflate the two |
| Stories | 1080×1920, 9:16 | Reported up to 60 sec per clip | Same general safe-zone logic as Instagram Stories — keep essentials out of the top/bottom UI bands |

[secondary, corroborated across multiple 2026 spec guides for all rows] medium-high confidence on dimensions; the Reels 90-second figure and feed-video 240-minute figure both appear consistently across independent sources.

**What performs on Facebook (2026):** the same general shift toward Reels-style short vertical video applies on Facebook as on Instagram, and Facebook Page Insights' own emphasis on click-based metrics (link clicks, CTR, outbound clicks) suggests the platform's practical value for a software brand is less about raw reach and more about driving traffic to the site/app — worth designing Facebook posts around a clear link/CTA rather than pure engagement-bait. This is an inference from the confirmed Insights metric set above, not a separately-sourced algorithm statement — flagged as reasoning, not a new claim.

**Hashtags on Facebook:** minimal impact on reach — one corroborated cross-posting guide recommends limiting Facebook hashtags to 1–2 if used at all, versus Instagram's now-enforced 5-per-post cap. [secondary, single-source on the specific "1–2" number] low-medium confidence on the exact number, but directionally consistent with Facebook hashtags having long been a much weaker discovery mechanism than Instagram's.

**Cadence for a brand starting from zero:** roughly **1–2 posts per day**, with one solid daily post being enough to stay visible and a second reserved for something timely (launch, update, event, customer story). [secondary, corroborated] medium confidence — again a best-practice consensus, not a platform rule.

**Cross-posting Instagram ↔ Facebook — what's safe to automate vs. what should be native:**

- Both accounts must be linked through Meta Accounts Center before any cross-posting is possible.
- Meta's 2026 ranking behavior increasingly **favors platform-native content** — simply copying the same post to both platforms via auto-crosspost can reduce visibility on both, especially on Instagram, versus a version built for that platform's format and caption conventions.
- Recommended approach (a "tiered" strategy corroborated by one detailed 2026 cross-posting guide): treat **high-priority content** (launches, campaigns, hero pieces) as build-native-first-for-Instagram (vertical, hook-led) then manually adapt for Facebook — customizing caption, hashtag count (5 vs 1–2), and any links — rather than one-click auto-share. Lower-priority or purely archival content is reasonable to auto-crosspost.
- One source claims native creation "consistently outperforms" auto-shared content on Instagram engagement "by 3–5x" — this specific multiplier is **UNVERIFIED — could not confirm**, single-source, treat as directional only, not a quotable number.
- Practically for a brand starting from zero: auto-crossposting is acceptable for brand-safety/coverage on a thin team, but it should not be the default for anything meant to actually drive engagement or be the primary version of a post — build once natively for the platform where the content matters most, then adapt.

---

# PART 3 — SHARED META LAYER

## Meta Verified — pricing and what it gives a business

**Confidence: LOW on exact pricing.** Sources disagree with each other, sometimes within the same source:

- Individual/creator "Standard" tier: reported as **$11.99/month via web** and **$14.99/month via mobile app** (the web-vs-app price gap is a long-standing, well-corroborated Meta pattern, driven by Apple/Google app-store fees — this part is medium-high confidence).
- Individual tiers above Standard: figures reported inconsistently as $49.99 / $149.99 / $499.99 per month in one source, and as $44.99 / $119.99 / $349.99 per month in another, for what appear to be similarly-named "Plus/Premium/Max" tiers. These two sets of numbers **do not agree with each other** and could not be reconciled against an official Meta pricing page in this pass.
- Business-specific tiers are reported to exist at broadly the same price points as individual tiers but are billed **separately per asset** — one Facebook Page, one Instagram account, and one WhatsApp number are three distinct subscriptions, not one bundled brand subscription. This per-asset billing detail is corroborated across multiple sources and is medium-high confidence.
- **Recommendation: do not quote a specific Meta Verified price to anyone (internally or externally) without checking the live checkout flow at meta.com/meta-verified or inside Business Suite first.** Treat every number above as directional only.

**What it includes (higher confidence than the pricing):** a verified badge, proactive impersonation protection (Meta states it will remove accounts it determines are impersonating you), and direct customer support (reported as 24/7 chat/email access on at least the Standard tier). Higher tiers reportedly add a featured-profile boost, links inside Reels, additional team-member access to the subscription, and (at the top tiers) custom chat themes and dedicated strategy support. [secondary, corroborated across ~5 sources] medium confidence on the feature list, low confidence on which exact tier unlocks which specific feature.

**Free "authenticity" signals (non-paid):** could not confirm whether a free identity-confirmation/grey-badge path still exists for Pages or Instagram business accounts in 2026 separate from the paid Meta Verified badge. **UNVERIFIED — could not confirm.** Do not assume this exists without checking current in-app settings before promising it as a no-cost option.

## Linking Instagram and Facebook, and the account-management stack

Recap from the Facebook section above, stated once here since it governs both platforms: **Accounts Center** (in-app, both platforms) is the link point between a Facebook Page/profile and an Instagram account, and is where Meta's broader, still-rolling-out unified **"Meta Account"** (announced April 23, 2026) lives — this is presented as the evolution of Accounts Center, unifying Facebook, Instagram and connected devices under one login/passkey. **Meta Business Suite** is the daily posting/inbox/organic-insights layer for a brand running its own one-Page-plus-one-Instagram setup. **Meta Business Manager** (business.facebook.com/settings; increasingly labeled "Business Portfolio" in parts of the current UI) is the asset-and-people layer — Pages, ad accounts, catalogs, pixels, partner/people access, payment settings — and is where you add a second person's access without sharing a password, and where you'd manage things once a second Page, a second brand, or an agency/freelancer enters the picture. For a single-brand, one/two-person team, Business Suite covers daily operation; Business Manager/Business Portfolio is still the correct place to set up clean, revocable access for anyone beyond the original owner.

## Security, across both platforms

- 2FA on both Instagram and Facebook is configured through the same **Accounts Center → Password and Security → Two-factor authentication** screen once accounts are linked. Options: SMS, authenticator app (recommended over SMS, which is vulnerable to SIM-swap attacks), and — Facebook-only among the two — a physical security key; Instagram additionally offers WhatsApp as a code-delivery channel.
- A **Business Portfolio** owner can require 2FA for every person with access to that portfolio (an official Meta feature) — recommended for any brand account with more than one admin.
- Facebook's old **Trusted Contacts** recovery feature is reported discontinued (exact date unclear from available sources — see the Facebook security section above); the current recommended recovery path is **Facebook Protect** plus standard 2FA and up-to-date contact info.
- Baseline hardening recommendation for Katib Studio specifically: at least two people with full access to both the Instagram account and the Facebook Page (so a single lost device/compromised login doesn't lock the brand out), 2FA required for both, and periodic access review as the team changes.

---

## Open items for the owner / not fully verifiable in this pass

1. **Meta Verified exact business pricing** — could not reconcile conflicting secondary numbers; check meta.com/meta-verified or Business Suite directly before quoting a price anywhere (internal planning or external copy).
2. **Facebook Page name exact character limit** — Meta's own guidelines page (fetched directly) states the *rules* but never states a number; "50 characters" is the most repeated secondary figure but is unconfirmed against a primary source.
3. **Facebook free/non-paid "Confirmed" identity badge for Pages** — could not confirm whether this still exists in 2026 alongside paid Meta Verified.
4. **Exact CTA button list for Facebook Pages** — mechanism is officially confirmed; the specific button names are cross-corroborated from secondary sources only, since Meta's own help article renders the list dynamically in-app rather than documenting it in text.
5. **"3–5x" engagement multipliers** (native-vs-crossposted content performance, and DM-sends vs. likes ranking weight) — both appear in secondary sources as specific numbers but could not be traced to an official Meta statement; treat as illustrative, not quotable, figures.
6. **Facebook Trusted Contacts discontinuation date** — sources span 2022–2026 inconsistently; the *direction* (discontinued, replaced by Facebook Protect + 2FA) is corroborated, the *when* is not.

Several official Meta/Instagram/Facebook Help Center pages could not be rendered directly by this session's fetch tooling (client-side-rendered pages returned only a title, no body). Where a `messenger.com/help/<same-numeric-id>` mirror existed, it frequently rendered successfully and is cited above as **[OFFICIAL, fetched]**; where no working mirror was found, the entry relies on secondary-source corroboration and is labeled accordingly. A follow-up pass with a JS-rendering-capable fetch (or a logged-in browser session) could upgrade several "secondary, corroborated" items above to fully primary-sourced.
