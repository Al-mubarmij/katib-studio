# ADR 0183 — The language-equality law is the studio's, not only the website's

**Status:** Accepted, 2026-09-04. **Amends** `product/CHARTER.md` principle 7, and
supersedes the word *permanent* in `docs/DEVIATIONS.md` `D-028`. **Carries forward**
ADR 0151, which already holds the law's website half with an executable guard.

**Authority:** the owner's ruling of 2026-08-28, written as
[`../360/_archive/person-first-2026-09-01/02-LANGUAGE-EQUALITY-STANDARD.md`](../360/_archive/person-first-2026-09-01/02-LANGUAGE-EQUALITY-STANDARD.md)
and marked **binding** by [`../360/12-CARRIED-FORWARD.md`](../360/12-CARRIED-FORWARD.md).
That document's own closing line asked for this ADR:

> When the site work lands in the repo, this standard lands with it — as an ADR, with the
> parity gate as its executable guard, and the grounding file's findings as corpus
> entries — in the same commit, per the house rules.

Half of that happened. ADR 0151 landed the parity gate; the standard itself did not land.

**Companions:** ADR 0181 (the ledger this ruling sits in), ADR 0184 (the brand's half of
the same law: one identity, two scripts, equal craft).

**Numbering.** 0183. Every remote ref was scanned with `git ls-tree` immediately before
committing and again before pushing: 0150–0180 and 0182 were claimed, 0181 was the one
gap and this unit's first ADR took it, so 0183 sits above the high-water mark for want of
a second gap. 0182 belongs to another branch in flight.

## The law

Four principles, quoted from the source with its own emphasis. They are the law; the rest
of that document is how the law applies to a website.

> 1. **Structural equality from the first commit; content parity from the bilingual
>    release onward.** […] From the bilingual release onward, the full rule binds every
>    release: **ships in both, or ships in neither.**
> 2. **No default language.** Nothing in the system — URLs, code, configs, fallbacks —
>    encodes "the main language" with "the other language" beside it. Shipping English
>    content first is a *sequence*, not a hierarchy; the structure never records it. Where
>    a data structure forces an order, the order is documented as arbitrary.
> 3. **Authored, not translated.** […] Machine translation is never release evidence — the
>    same flag the app's own catalogs carry.
> 4. **Honesty about the seams.** During the English-first period, the site says so
>    plainly […] And where true symmetry is genuinely impossible or costly […] the
>    asymmetry is named, decided by the owner, and recorded — never slipped in silently.

Its precedent is named and checked in the source: the UN serves all six of its official
languages behind equal path prefixes, with no bare-root language.

## What already carries it, and what did not

**The website half is law already, and it is executable.** ADR 0151 states it and
`apps/web/scripts/parity-gate.mjs` enforces it. The gate's own failure message is the law's
own sentence, which is the strongest evidence a written rule ever got here:

> ``route "${route}" exists in /${locale}/ but not /${other}/ — ships in both, or ships in neither``
> — `apps/web/scripts/parity-gate.mjs:166`

Astro's `prefixDefaultLocale: true` with `redirectToDefaultLocale: false` means no
unprefixed content route is ever generated, so English never takes the bare root. The gate
runs in readiness mode today and flips to parity mode with the Arabic release.

**Two things did not carry.**

*The law's reach.* Its §8 says the standard "outlives the folder" and applies to the
campaign posts, the YouTube channel, the packet samples, the press kit, and eventually the
product chrome. ADR 0151 is the website's ADR and scopes it to the website, correctly for
what that ADR was. Nothing said the law binds the studio.

*The Charter's own wording.* Principle 7 read:

> 7. **English-first UI (`DEV-D-028`), EN + AR content with real bidi** — plus Arabic
>    integrity beyond basic bidi (exact-quote protection, per-show lexicon) when the show
>    pack lands.

and it cites `docs/DEVIATIONS.md` `D-028`, whose heading is *"Direction change: English-first
is now the permanent stated priority (2026-08-09)"*. **Permanent** is precisely what the
law of 2026-08-28 forbids: "Shipping English content first is a *sequence*, not a
hierarchy; the structure never records it." A north-star principle that records English as
the permanent priority is the structure recording the hierarchy, and it is nineteen days
older than the ruling that says not to.

## The decision

**The language-equality law is the studio's law.** It binds every surface the studio
publishes and every surface it will publish, in the terms its own text sets: structural
equality now, content parity from the bilingual release onward, no default language,
authored rather than translated, and every unavoidable asymmetry named and decided rather
than slipped in.

**The Charter's principle 7 is amended.** Old and new, in full:

> **Was:** 7. **English-first UI (`DEV-D-028`), EN + AR content with real bidi** — plus
> Arabic integrity beyond basic bidi (exact-quote protection, per-show lexicon) when the
> show pack lands.

> **Now:** 7. **Arabic and English are equals: neither is the original, neither is the
> translation** (the owner's law of 2026-08-28; ADR 0183). Content is EN + AR with real
> bidi — plus Arabic integrity beyond basic bidi (exact-quote protection, per-show
> lexicon) when the show pack lands. The chrome is English **today** and the Arabic
> interface waits on the owner's word (ruling D11, 2026-08-30; `FR-U216`) — a sequence,
> not a hierarchy, which is what supersedes `DEV-D-028`'s "permanent".

`D-028` keeps its entry and its history, with a dated note pointing here, per that file's
own supersession convention.

**What does not change.** D11 stands exactly as ruled: the app's Arabic chrome and the
Arabic website wait until the owner asks, because the owner writes all Arabic themselves.
`FR-U216` stays `owner-decision` in the Feature Register. This ADR schedules nothing,
builds nothing, and moves no roadmap row. It changes what the records *say*, so that a
later session reading principle 7 cannot conclude the Arabic interface was ruled out.

The law also does not bind the app's chrome today, and says so itself:

> The standard binds the *public surfaces* now. Inside the app, today's truth is:
> **content** is fully bilingual with real bidi (that's the product's core), **chrome** is
> English-first with first-pass Arabic catalogs awaiting your native verification (§A12)

That is the honest seam, and principle 7 now states it as a seam rather than as a
principle.

## The three questions

**Does it augment the writer?** Yes, and this one is direct. A writer who works in Arabic
is half of the audience the destination names. The failure this closes is a session
reading "English-first UI" as settled doctrine and refusing, declining or quietly
deprioritising Arabic work on that basis — which would take capability away from a real
writer. Nothing here promises the Arabic interface; it removes a false reason not to build
it when the owner asks.

**Does it follow the studio's soul and purpose?** Yes. The Charter already commits to "EN +
AR content with real bidi" and the destination to a writer working "in Arabic, English, or
both". The law is the owner's own, marked binding by the 360's own carried-forward map,
and its site half is already the studio's most literal case of ADR 0046's lesson: a written
rule became an executable one and held.

**Is it verified and grounded?** Yes. Every claim above is a path and a line: the parity
gate's message at `parity-gate.mjs:166`, the Astro i18n configuration, ADR 0151's own
paragraphs, `D-028`'s heading, the Charter's principle 7 as it stood. The one judgement —
that "permanent" contradicts "a sequence, not a hierarchy" — is stated as a reading, with
both texts quoted so anyone can check it.

## Consequences

- `product/CHARTER.md` principle 7 changes, by this ADR, per the Charter's own rule.
- `docs/DEVIATIONS.md` `D-028` gains a dated supersession note. Its entry, and the history
  of why the direction changed in 2026-08-09, stay as written.
- A unit that adds a public surface — a site page, a launch asset, a published document —
  answers the law's four principles or names the asymmetry. Where that surface is a route
  on `katibstudio.com`, the parity gate already answers for it.

## Stated limits

- **The reach is written, not executable.** The parity gate covers routes under `apps/web`.
  Nothing mechanically checks a launch asset, a social bio, or a published document against
  the law, and inventing a guard for surfaces outside the repository would be a guard that
  cannot see its subject. The gate covers what it can see; a person covers the rest.
- **This does not make the Arabic UI a plan.** It is deferred by an owner ruling, and
  `FR-U216` says so. Reading this ADR as scheduling that work would be the mirror of the
  error it corrects.
- **The Charter's amended line still names one language as today's chrome.** That is the
  truth, and the law's own §4 requires the seam be stated rather than hidden. It stops
  being true the day the Arabic interface ships, and that day the line changes again.
