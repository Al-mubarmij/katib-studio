# The 360 documents

The launch and presentation plan for Katib Studio, written in sessions on the owner's own
machine between 2026-08-29 and 2026-09-01 and delivered to this repository on 2026-09-04.
It covers how the studio is presented outside itself: which platforms it launches on, how
each account is set up, what the assets measure, what the copy says, and what the first
month posts. Nothing here was written against the code, and nothing here has been checked
against the studio at HEAD.

**This folder is reference, not authority.** It does not decide what the studio builds and
it does not alter the sequence. The four documents that DO carry owner rulings are named in
"Rulings that live only here" below, and they are the reason this folder cannot simply be
read as background.

The set is delivered as it was written, with two exceptions: `.DS_Store` files were dropped,
and trailing whitespace was stripped so the repository's `git diff --check` gate passes (the
same normalization the identity package took in `brand/identity/PROVENANCE.md`). No wording,
number or filename changed.

## The current set, in reading order

- [00-START-HERE.md](00-START-HERE.md) — the index and setup order for the whole plan, with the month-1 owner decisions.
- [01-STUDIO-FIRST-STRATEGY.md](01-STUDIO-FIRST-STRATEGY.md) — the strategy: the brand-first pivot, the audience, each platform's role, the quiet-build first month, and which metrics count.
- [02-PLATFORM-FOUNDATIONS.md](02-PLATFORM-FOUNDATIONS.md) — what is shared across all five platforms: naming, account types, two-factor setup, the Meta business layer, verification, link policy.
- [03-SETUP-INSTAGRAM.md](03-SETUP-INSTAGRAM.md) — the Instagram runbook: profile fields, account type, security, content specs, cadence, first-run checklist.
- [04-SETUP-FACEBOOK.md](04-SETUP-FACEBOOK.md) — the Facebook Page runbook: profile fields, access roles, security, content specs, cross-posting, first-run checklist.
- [05-SETUP-X.md](05-SETUP-X.md) — the X runbook: profile fields, account settings, two-factor setup, verification tiers, content specs, first-run checklist.
- [06-SETUP-LINKEDIN.md](06-SETUP-LINKEDIN.md) — the LinkedIn Company Page runbook: profile fields, admin roles, content formats, cadence, first-run checklist.
- [07-SETUP-TIKTOK.md](07-SETUP-TIKTOK.md) — the TikTok runbook: profile fields, why a Business account, the music licensing rules, content specs, first-run checklist.
- [08-ASSET-SPECS.md](08-ASSET-SPECS.md) — the pixel specs for avatars, banners, posts and video on all five platforms, with the volatile ones flagged to verify before use.
- [09-BIO-AND-COPY-KIT.md](09-BIO-AND-COPY-KIT.md) — the bios, display names, links and first and pinned post copy for each platform, in English with a first-pass Arabic bio.
- [10-FIRST-MONTH.md](10-FIRST-MONTH.md) — the week-by-week posting calendar for month one, with a drafted caption for each slot.
- [11-VOICE-AND-GUARDRAILS.md](11-VOICE-AND-GUARDRAILS.md) — the voice standard for social copy, the banned words and shapes taken from the AI-writing catalog, and the pre-publish checklist.
- [12-CARRIED-FORWARD.md](12-CARRIED-FORWARD.md) — which archived person-first documents still apply and which the brand-first ruling superseded.
- [13-GROUNDING.md](13-GROUNDING.md) — the sources behind the plan's claims, and a ledger of the numbers that were not verified or that move.
- [14-GAPS-AND-POTENTIAL.md](14-GAPS-AND-POTENTIAL.md) — the blind spots, the growth moves not taken, the risks, and the decisions resolved or left open as of 2026-09-01.

## The research behind it

Five sourced passes. They are the evidence for the runbooks above and are not part of
`docs/studio/research/`, which is the studio's own verified-conventions corpus.

- [research/R1-instagram-facebook.md](research/R1-instagram-facebook.md) — Instagram and Facebook setup, limits, algorithm behaviour, and Meta Verified pricing, with sources and dates.
- [research/R2-linkedin-x.md](research/R2-linkedin-x.md) — LinkedIn Company Page and X setup, limits, and content practice, with sources and dates.
- [research/R3-tiktok-and-asset-specs.md](research/R3-tiktok-and-asset-specs.md) — TikTok setup and platform rules, plus the cross-platform pixel-spec table `08-ASSET-SPECS.md` draws from.
- [research/R4-software-brand-social-playbook.md](research/R4-software-brand-social-playbook.md) — a discovery pass on how bootstrapped software brands with no founder face actually grow.
- [research/R5-video-production.md](research/R5-video-production.md) — producing bilingual video with no presenter on camera, using Remotion and voice-only narration.

## The archived person-first set

Superseded on 2026-09-01, when the owner ruled the launch brand-first and the studio, not
the person, became the public face. Kept because parts of it are still the record: read
[12-CARRIED-FORWARD.md](12-CARRIED-FORWARD.md) first to see which. Do not read this set as
current strategy.

- [_archive/person-first-2026-09-01/_WHY-ARCHIVED.md](_archive/person-first-2026-09-01/_WHY-ARCHIVED.md) — why the set was archived, and what survived the ruling.
- [_archive/person-first-2026-09-01/00-READ-THIS-FIRST.md](_archive/person-first-2026-09-01/00-READ-THIS-FIRST.md) — the original index, its sources, and its reading order.
- [_archive/person-first-2026-09-01/01-THE-360-PLAN.md](_archive/person-first-2026-09-01/01-THE-360-PLAN.md) — the original master plan: the five-crafts thesis, the workstreams, the sequence, the costs.
- [_archive/person-first-2026-09-01/02-LANGUAGE-EQUALITY-STANDARD.md](_archive/person-first-2026-09-01/02-LANGUAGE-EQUALITY-STANDARD.md) — the Arabic and English parity law for URLs, typography and content. **Carries a ruling; see below.**
- [_archive/person-first-2026-09-01/03-WEB-AND-DEPLOYMENT.md](_archive/person-first-2026-09-01/03-WEB-AND-DEPLOYMENT.md) — the website architecture plan: Astro, Cloudflare Workers, the DNS cutover, security headers, the phased launch gates.
- [_archive/person-first-2026-09-01/04-BRAND.md](_archive/person-first-2026-09-01/04-BRAND.md) — the brand identity draft: the name in both languages, typography, voice, visual register. **Carries a ruling; see below.**
- [_archive/person-first-2026-09-01/05-COPY-DECK.md](_archive/person-first-2026-09-01/05-COPY-DECK.md) — draft bilingual website copy, page by page, for home, product, hand-off, standard, about and help.
- [_archive/person-first-2026-09-01/06-CONTENT-AND-ARTICLES.md](_archive/person-first-2026-09-01/06-CONTENT-AND-ARTICLES.md) — the plan for field notes, the Standard document, and a making-of article series.
- [_archive/person-first-2026-09-01/07-SOCIAL-CAMPAIGN.md](_archive/person-first-2026-09-01/07-SOCIAL-CAMPAIGN.md) — the original social campaign, built on the owner's own audience and voice.
- [_archive/person-first-2026-09-01/08-YOUTUBE.md](_archive/person-first-2026-09-01/08-YOUTUBE.md) — the original YouTube plan, built on the owner's own radio bulletin as the channel's engine.
- [_archive/person-first-2026-09-01/09-PORTFOLIO.md](_archive/person-first-2026-09-01/09-PORTFOLIO.md) — the owner's personal five-crafts portfolio plan, paused by the brand-first ruling.
- [_archive/person-first-2026-09-01/10-OWNER-DECISIONS.md](_archive/person-first-2026-09-01/10-OWNER-DECISIONS.md) — the dated ledger of owner rulings D1 to D14. **Carries rulings; see below.**
- [_archive/person-first-2026-09-01/11-GROUNDING.md](_archive/person-first-2026-09-01/11-GROUNDING.md) — the sources and confidence ledger behind the original website and brand claims.
- [_archive/person-first-2026-09-01/12-EMAIL.md](_archive/person-first-2026-09-01/12-EMAIL.md) — a stub. Its Microsoft 365 research was removed as superseded; the file exists so the numbering does not shift.
- [_archive/person-first-2026-09-01/13-EMAIL-GOOGLE-WORKSPACE.md](_archive/person-first-2026-09-01/13-EMAIL-GOOGLE-WORKSPACE.md) — the executed Google Workspace email runbook, with the DNS records it set.
- [_archive/person-first-2026-09-01/14-AI-WRITING-SIGNS.md](_archive/person-first-2026-09-01/14-AI-WRITING-SIGNS.md) — a pointer to `docs/studio/reference/ai-writing-signs.md` and how the plan applies it to copy. The catalog itself is not duplicated here.
- [_archive/person-first-2026-09-01/15-TASTE-LAYER.md](_archive/person-first-2026-09-01/15-TASTE-LAYER.md) — a visual taste override for the website, written in the Claude skill file shape with YAML frontmatter rather than as prose.
- [_archive/person-first-2026-09-01/16-NEXT-SESSION-WEBSITE-HANDOFF.md](_archive/person-first-2026-09-01/16-NEXT-SESSION-WEBSITE-HANDOFF.md) — a handoff prompt telling a later session how to build the website from this plan.

## Rulings, and where they live now

Four documents state owner decisions rather than record context. When the 360 set landed
this section said that none of them was in `product/CHARTER.md` or in any ADR, and named
reconciling them as a unit of its own. That unit ran on 2026-09-04 and found the premise
half wrong: most of these rulings were already in an ADR, and what was missing was the
ledger saying so. The census, ruling by ruling, is
[ADR 0181](../decisions/0181-the-owner-rulings-live-in-the-records.md).

1. `_archive/person-first-2026-09-01/10-OWNER-DECISIONS.md` — the D1 to D14 ledger, dated 2026-08-30. **Now:** [ADR 0181](../decisions/0181-the-owner-rulings-live-in-the-records.md) reconciles every row — D1, D4, D7, D10, D12 and D14 were already in ADR 0151; D5 and the quiet-test-channel posture in ADR 0150; D9 in ADR 0160; the licence posture in ADR 0117; D2 in the Charter and ADR 0155. The trademark waiver, D6, D8 and D13 had no home and are stated in ADR 0181 itself.
2. `_archive/person-first-2026-09-01/02-LANGUAGE-EQUALITY-STANDARD.md` — the binding structural law, "ships in both, or ships in neither". **Now:** [ADR 0183](../decisions/0183-the-language-equality-law-is-the-studios.md) states it as the studio's law and amends the Charter's principle 7, which had recorded English-first as permanent. ADR 0151 already carried its website half, enforced by `apps/web/scripts/parity-gate.mjs`.
3. `_archive/person-first-2026-09-01/04-BRAND.md` — the 2026-08-29 identity correction and the Arabic mark استديو الكاتب. **Now:** [ADR 0184](../decisions/0184-the-brand-is-the-studio-in-both-scripts.md) states the identity rule for every public surface, the twin of ADR 0155's sweep inside the repository, and puts the Arabic mark in the Charter's name line. ADR 0150 §4 and ADR 0152 had already recorded the mark.
4. `14-GAPS-AND-POTENTIAL.md` §5, echoed in `00-START-HERE.md` — three rulings dated 2026-09-01 that post-date the D1 to D14 ledger. **Now:** stated in [ADR 0181](../decisions/0181-the-owner-rulings-live-in-the-records.md), which folds them into the ledger they extend rather than giving one ledger two records.

The §B row this section was holding — because `OPEN-QUESTIONS.md` was at its byte budget and
being split by an unmerged branch — is closed rather than filed: the split landed as ADR 0168
and the question it asked is answered above. What the reconciliation deliberately did **not**
do is in [`../open-questions/B-left-open-on-purpose.md`](../open-questions/B-left-open-on-purpose.md).

**The runbook tasks stay here.** §5's other five items — the handles and the Facebook
username's suspected typo, founder amplification, the `/links` page, verification spend, and
adding TikTok to the site's footer — are launch tasks, not decisions about the studio, and
this folder is where they get done.

## Before this repository is ever public

The repository is private today, and the note in `docs/studio/research/repo-hygiene-and-readme.md`
records why history is hard to redact afterwards. Two things in this folder would carry over.

- `_archive/person-first-2026-09-01/13-EMAIL-GOOGLE-WORKSPACE.md` line 24 names the owner's personal Gmail address as the account's contact. It is his own address in his own private repository, so it was left as written rather than edited on the way in.
- Several archived documents name the owner's professional identity and following, which the brand-first ruling at D12 deliberately keeps unassociated from the studio.

## Two things the documents used to get wrong about themselves

Both were fixed by R4 on 2026-09-11 (ADR 0221). Recorded here so the fix has a paper trail.

- `00-START-HERE.md` and `13-GROUNDING.md` used to say the plan rests on four research passes. There are five; both files now say so and name `research/R5-video-production.md`.
- The Facebook handle `katitbstudio.ktb` was flagged as a probable typo for `katibstudio.ktb` in six documents. The flag now lives once, in `04-SETUP-FACEBOOK.md`; the other five point to it.
