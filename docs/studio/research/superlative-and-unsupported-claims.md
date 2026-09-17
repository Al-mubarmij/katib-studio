# Superlative and unsupported claims in advertising — the published authorities, and whether any of them enumerate words

**Provenance:** claude-sonnet-5 · subagent · 2026-09-04

**Index summary (moved from `INDEX.md` 2026-09-17, ADR 0154's one-line-per-entry rule; text unchanged):** a DISCOVERY pass whose load-bearing finding is negative: no advertising authority publishes a superlative word list, only the puffery principle; the UK ASA's per-word guidance pages are the nearest thing and are what the studio's list is. Checked 2026-09-04

**Index summary** (moved here verbatim from `INDEX.md` on 2026-09-05, the index's own one-line-per-entry rule, ADR 0154: the row had grown to a paragraph and the index has a byte budget it was about to fail): who rules on them, and whether anyone enumerates words](superlative-and-unsupported-claims.md) — a DISCOVERY pass finding that NO authority publishes a superlative word list: the FTC, the US NAD, the UK ASA/CAP, the EU's UCPD, the UAE, Saudi Arabia and Egypt all state the puffery/objective-claim PRINCIPLE instead. The UK ASA's per-word guidance pages (Best, No. 1, Leading, Premier, Best-selling) are the only near-enumeration and are what the studio's list is; the FTC's Green Guides are the one confirmed exception and cover environmental terms only; no Arabic enumeration or parallel doctrine found anywhere. Egress was blocked, so every finding is search-snippet evidence and the entry says so. Checked 2026-09-04

**Index summary:** DISCOVERY pass on the open question behind the Campaign copy-checks
unit's "names vague or unsupported superlative claims" check: what published, citable
authority rules on superlative/unsupported claims, and does any of them publish an
ENUMERATED WORD LIST or only a PRINCIPLE? Checked the FTC (puffery + the reasonable-
consumer/objective-vs-subjective test, no list), the UK ASA/CAP Code (principle, PLUS —
the one real near-enumeration found — a curated set of per-word interpretive guidance
pages: "Best," "No.1," "Leading," "Premier," "Best-selling," "Superlative," "Parity"),
the EU UCPD (principle plus a 31-item blacklist of deceptive SCENARIOS, not words), the
UAE National Media Council, Saudi Arabia's CITC/GCAM/MCI, and Egypt's Consumer Protection
Law (all principle-only, no enumeration, no Arabic-specific enumeration found anywhere).
Found along the way: Google Ads' own advertiser policy names illustrative violation
phrases; NAD (the US industry self-regulator) applies the same measurable-attribute test
as the FTC; the FTC's Green Guides DO enumerate specific defined terms, but only for
environmental marketing claims, not general superlatives — the one confirmed exception
to "principle, not list" anywhere in this pass.

**Honest caveat on method — read before trusting a "no list exists" claim.** This
session's sandboxed egress proxy blocks direct `curl` and `WebFetch` to every general web
domain tried (`en.wikipedia.org`, `www.ftc.gov`, `www.asa.org.uk`, `eur-lex.europa.eu` all
returned `403`/`EGRESS_BLOCKED` on direct fetch — confirmed by testing, not assumed).
Every finding below is **WebSearch aggregate-snippet evidence** — the search tool's own
synthesis of multiple indexed pages, not this pass independently re-reading a full source
document. Per this project's standing rule that "no resource exists" must be VERIFIED
before it stops a build: this pass ran targeted searches (not one search, many, each
below) specifically hunting for an enumeration — general, per-jurisdiction, per-platform,
and Arabic-specific — before concluding one does not exist at the general level. That is
the strongest verification a blocked-egress session can produce; a session with open web
access should still independently re-fetch the primary sources named below before this
finding is treated as final.

## The verdict, stated plainly

**No authority checked in this pass publishes a general-purpose enumerated list of
forbidden or restricted superlative WORDS ("best," "leading," "guaranteed," "unrivaled," …)
that a tool could check a draft against directly.** Every jurisdiction and platform found —
US (FTC, NAD), UK (ASA/CAP), EU (UCPD), UAE, Saudi Arabia, Egypt, and Google's own ad
platform — states a **PRINCIPLE** instead: a claim is actionable when a reasonable
consumer would take it as an OBJECTIVE, MEASURABLE, VERIFIABLE fact rather than obvious
puffery, and the marketer must hold evidence for objective claims. **"Puffery" IS a
defined legal term with a real test**, not a vague folk category — see §1. **The UK ASA is
the one body that comes closest to a de facto enumeration**: it maintains individual,
named guidance pages for specific recurring superlative TERMS (see §2) — not a
"forbidden words" blacklist, but a curated set of the words its own casework returns to
often enough to deserve their own page. **The one confirmed TRUE enumeration found
anywhere in this pass is domain-narrow, not general**: the FTC's Green Guides define
specific environmental-marketing terms with precise thresholds (see §5) — a real
exception to "principle only," but scoped to "recyclable/compostable/free of," not to
"best/leading/unrivaled." **No Arabic-language enumeration or principle statement was
found anywhere** — not from any Gulf regulator, not from Egypt's consumer-protection
authority, not from any Arabic-language trade or academic source searched. Arabic-market
regulators (UAE, Saudi, Egypt) state the SAME kind of principle as the Western bodies —
truthful, non-deceptive, evidence-backed — in their own statutory language, but this pass
found no Arabic-specific elaboration of what counts as puffery versus an objective claim,
and no Arabic list, curated or otherwise. **For a writing tool: the honest, buildable
check is "flag a superlative/absolute word or phrase and ask whether it is backed by
something the writer can point to" — never "this word is forbidden."** That is exactly
the shape ADR 0004 already requires (plain finding, never a verdict), and it is also what
every regulator above actually asks a marketer to be ready to show, not a word they may
never type.

## 1. Puffery — a real, defined legal term, with a real (if fuzzy) test

**FTC** (search-checked 2026-09-04, aggregate over multiple legal-practice summaries of
FTC/court doctrine, not the FTC's own primary text directly re-fetched this pass):
puffery is "advertising claims that are so exaggerated or hyperbolic that a reasonable
consumer cannot possibly rely on them" — courts apply a **reasonable-consumer test**
(does the statement, in context, have a probability of misleading a reasonable portion of
the audience) and, as the operative FACTOR test, ask whether the claim is **"objective,
measurable, verifiable, or falsifiable."** Vague, subjective claims ("the best coffee in
the world," "unmatched quality") are the textbook puffery examples that keep recurring
across sources. Sources: [Kilpatrick Townsend — 5 Key Takeaways: Puffery Versus Objective
Claims (NAD 2024 conference)](https://ktslaw.com/Insights/Perspectives/2024/9/5-Key-Takeaways-Puffery-Versus-Objective-Claims-in-Advertising),
[The Fashion Law — What is puffery?](https://www.thefashionlaw.com/puffery/), [Crowell &
Moring — A Circuit-By-Circuit Review Of The False Ad Puffery Defense](https://www.crowell.com/a/web/rzFGRpKn7tRux2VbjwY8Ex/4TtkaW/20221006-a-circuit-by-circuit-review-of-the-false-ad-puffery-defense.pdf).
Checked 2026-09-04.

**NAD** (the US National Advertising Division, part of BBB National Programs — the
industry's own self-regulatory body, distinct from the FTC): its 2024 annual conference
(reported by Kelley Drye, Davis+Gilbert, Morgan Lewis, all search-checked 2026-09-04)
restated the same test in NAD's own casework terms — whether a claim "addresses specific,
measurable attributes and characteristics." NAD determined **"ultimate" and "best" claims
were NOT puffery when presented alongside objectively measurable attributes** — i.e. the
same word ("best") can be puffery or an actionable claim depending on what surrounds it,
confirming context, not the word alone, drives the test. Sources: [Kelley Drye — Highlights
from the 2024 NAD Conference](https://www.kelleydrye.com/viewpoints/blogs/ad-law-access/highlights-from-the-2024-national-advertising-division-conference),
[Kilpatrick Townsend, cited above]. Checked 2026-09-04. **Verdict: confirmed** — puffery
is a real, named legal category with a real (context-dependent, not word-list-driven)
test, in both government (FTC) and industry self-regulatory (NAD) practice.

## 2. UK CAP Code / ASA — the closest thing to a curated word list, and why it still isn't one

The **CAP Code Rule 3.7** requires "documentary evidence to substantiate claims that
consumers are likely to regard as objective and that are capable of objective
substantiation"; **Rule 3.2** carves out the puffery exception — "obvious exaggerations…
that the average consumer is unlikely to take literally," allowed "provided they do not
materially mislead." The load-bearing detail for this pass: **the ASA's own "Advice
online" hub publishes a separate, individually named guidance page per recurring
superlative term** — confirmed page titles found this pass: **"Superlative"** (the general
page), **"Best,"** **"No. 1,"** **"Leading,"** **"Premier,"** **"Best-selling,"** and
**"Parity and top parity."** Each page states the SAME underlying principle (would a
consumer read this as objective? if so, substantiate it) applied to that specific word's
own case history — e.g. the "No. 1" / "Best-selling" page: **"claims likely to be
interpreted as 'best-selling' claims… comparative evidence relating to unit-sales, market
share, or both, will likely be required,"** illustrated by the ASA's own ruling that the
AA's **"The UK's number 1 breakdown service provider"** claim would be read as a
most-members claim and needed evidence for that specific reading. This is **not a
blacklist** — nothing on these pages says a marketer may never use "best" or "leading" —
but it IS the one real, citable instance of a regulator maintaining a standing, named,
per-word reference set, which is a genuinely different and more citable shape than the
FTC's case-law-only approach. Sources: [ASA/CAP — Types of claims: Superlative](https://www.asa.org.uk/advice-online/types-of-claims-superlative.html),
[ASA/CAP — Types of claims: "Best"](https://www.asa.org.uk/advice-online/types-of-claims-best.html),
[ASA/CAP — Types of claims: "No. 1"](https://www.asa.org.uk/advice-online/types-of-claims-no-1.html),
[ASA/CAP — Types of claims: "Leading"](https://www.asa.org.uk/advice-online/types-of-claims-leading.html),
[ASA/CAP — Types of claims: "Premier"](https://www.asa.org.uk/advice-online/types-of-claims-premier.html),
[ASA/CAP — Types of claims: "Best-selling"](https://www.asa.org.uk/advice-online/types-of-claims-best-selling.html),
[ASA/CAP — Types of claims: Parity and top parity](https://www.asa.org.uk/advice-online/types-of-claims-parity-and-top-parity.html),
[ASA/CAP — Substantiation](https://www.asa.org.uk/advice-online/substantiation.html). Checked
2026-09-04. **Verdict: confirmed, and the single most useful precedent in this pass** — if
the Campaign check ever wants a starter word list to seed its detector, THIS is the real,
named, citable set of terms a real regulator treats as recurring superlative claims: best,
no. 1, leading, premier, best-selling, and the general "superlative" category the ASA's
own page defines. It is worth noting the **Irish equivalent (adstandards.ie)** surfaced in
this pass's search results as running a structurally similar Misleading Advertising code
section, not independently confirmed further this pass.

## 3. EU UCPD — a real blacklist exists, but it blacklists SCENARIOS, not superlative words

The Unfair Commercial Practices Directive (2005/29/EC) states the general test —
"advertising which... deceives or is likely to deceive... and which... is likely to
affect their economic behavior" — and, separately, the **Misleading and Comparative
Advertising Directive (2006/114/EC)** governs comparative claims specifically. **Annex I**
of the UCPD is a genuine, confirmed **31-item blacklist of commercial practices
"considered unfair in all circumstances"** — but every example this pass found is a
deceptive SCENARIO (falsely claiming limited-time-only availability; falsely claiming to
be a signatory to a code of conduct; direct exhortations to children to buy; bait
advertising), never a forbidden superlative WORD. Sources: [European Commission — Unfair
commercial practices directive](https://commission.europa.eu/law/law-topic/consumer-protection-law/unfair-commercial-practices-and-price-indication/unfair-commercial-practices-directive_en),
[EUR-Lex — Annex I, Commercial practices which are in all circumstances considered
unfair](https://eur-lex.europa.eu/resource.html?uri=cellar:e6fc22bd-9b63-45a6-9eba-204809bd9072.0006.02/DOC_2&format=PDF).
Checked 2026-09-04. **Verdict: refuted as a word source, confirmed as a scenario
blacklist** — worth naming precisely because "the EU has a blacklist" is true and
misleading in the same breath: it blacklists PRACTICES, not vocabulary, so it does not
answer this pass's question the way it might first appear to.

## 4. Gulf and Egyptian authorities — principle-only, and no Arabic enumeration found anywhere

**UAE**: the National Media Council's Advertising Standards prohibit "misleading claims of
a comparative nature," "statements relating to uniqueness that have a tendency to
deceive," "exaggerations," and "assertions of exclusivity" — principle language, matching
the FTC/ASA/UCPD shape exactly, with no enumerated word list found. Enforcement carries
fines reportedly up to Dh1 million for violations. Sources: [Al Tamimi & Company —
Advertising standards for the UAE](https://www.tamimi.com/law-update-articles/advertising-standards-for-the-uae/),
[Al Tamimi — Media Law and Advertising Standards in the UAE](https://www.tamimi.com/law-update-articles/media-law-and-advertising-standards-in-the-uae-key-rules-and-restrictions/).
Checked 2026-09-04.

**Saudi Arabia**: regulatory responsibility is split across CITC (with GAMR) for
marketing generally, GCAM/the Ministry of Media for audiovisual media, and the Ministry
of Commerce (MCI) for consumer-protection enforcement under the E-Commerce Law and
Consumer Protection Law; ads "must not include any false statements, misrepresentations,
or deceptive claims," covering "exaggerated product claims" among other named categories
— again a principle, with enforcement actions (24 advertisers fined on Snapchat/TikTok in
one cited 2022 sweep) rather than a published word list. Sources: [Ministry of Commerce
(Saudi Arabia) — 24 advertisers fined for e-advertising violations](https://mc.gov.sa/en/mediacenter/News/Pages/28-09-22-01.aspx),
search aggregate over Lexology and compliance-guide summaries. Checked 2026-09-04.

**Egypt**: Consumer Protection Law No. 181 of 2018 prohibits "any statement that may
mislead consumers, whether through exaggeration, omission, ambiguity or implication,"
enforced by the Consumer Protection Agency, criminal penalties up to EGP 2 million per
violation. Source: search aggregate over Al Tamimi and Chambers Global Practice Guides
summaries of the statute. Checked 2026-09-04.

**GCC-wide**: the GCC Standardization Organization (GSO) publishes technical product
standards (cosmetics, vehicles, chemicals); no GCC-wide advertising-content standard
addressing misleading or superlative claims was found in this pass's searches of GSO's
own standards store.

**Arabic-language search specifically** (`هيئة الإعلام قواعد الإعلان الكلمات المطلقة "الأفضل"
مبالغة إعلانية`, checked 2026-09-04): returned general discussion of "المبالغات الإعلانية"
(advertising exaggeration) as a known concept — one snippet defines it plainly as
"claiming a product is 'the best' without offering any evidence" — but **no regulator-
published Arabic list or Arabic-specific principle document distinct from the
English-language statutes above.** **Verdict: honestly unresolved in the direction of "no
enumeration exists," and no Arabic-specific elaborated framework (an Arabic equivalent of
the ASA's per-word pages, say) was found either** — the Arabic-market regulators state the
international principle in Arabic-language law, not a parallel Arabic doctrine.

## 5. The one confirmed TRUE exception — the FTC Green Guides enumerate specific terms

The FTC's **Green Guides** (Guides for the Use of Environmental Marketing Claims, most
recently revised 2012, a further revision proposed and then not finalized as of the most
recent search snippet) are the one place this pass found a REAL enumeration: specific
defined terms — **"recyclable," "recycled content," "free of," "degradable,"
"compostable"** — each with FTC-stated conditions for honest use (e.g. what threshold of
recycled material justifies "recycled content"). The FTC explicitly **declined** to define
"organic" (deferring to USDA's National Organic Program) and **declined** to define
"natural" or "sustainable," citing insufficient consumer-perception data and excessive
context-dependence. Sources: [FTC — Environmental Marketing](https://www.ftc.gov/business-guidance/advertising-marketing/environmental-marketing),
[Federal Register — Guides for the Use of Environmental Marketing Claims](https://www.federalregister.gov/documents/2022/12/20/2022-27558/guides-for-the-use-of-environmental-marketing-claims).
Checked 2026-09-04. **Verdict: confirmed, and the load-bearing exception for this pass's
whole question** — a general "best/leading/unrivaled" superlative check has NO enumerated-
word precedent anywhere found; a NARROW, DOMAIN-SPECIFIC claim category (environmental
marketing) DOES have one, and even there the FTC refused to enumerate the two words
("natural," "sustainable") most likely to come up in ordinary marketing copy, on the
stated ground that they are too context-dependent for a fixed rule. This is direct,
citable support for the studio's own no-score, plain-finding posture (ADR 0004): even the
FTC, faced with the chance to fix a word list, chose not to for the words that resist it.

## Found along the way

- **Google Ads' own advertiser policy** ("False, misleading, or unrealistic claims" and
  "Unreliable claims," support.google.com, search-checked 2026-09-04) is a PLATFORM
  self-policy, not a government authority, but directly relevant to a Campaign writer:
  Google names **"#1 in the world"** and **"guaranteed results"** as its own illustrative
  examples of claims that get an ad disapproved without substantiation. This is a
  practical, checkable-today fact for any Campaign asset destined for a paid platform —
  worth a future citation if the studio ever adds a per-platform "this claim may get your
  ad rejected" note, distinct from the legal check this unit is building. Source: [Google
  Ads Help — False, misleading, or unrealistic claims](https://support.google.com/adspolicy/answer/6086777?hl=en).
  Checked 2026-09-04.
- **DASMA's "Dangerous Words"** (dasma.com/dangerous-words, a US door/access-systems
  industry association's own published words-to-avoid guidance, search-checked
  2026-09-04) is a real example of an INDUSTRY BODY — not a government regulator —
  publishing its own enumerated words-to-avoid list for its member companies' marketing
  copy (words like "fully guaranteed," "ensure," "lifetime" without qualification). It is
  narrow to one industry and not a general authority, but it is genuine evidence that
  SOME real organizations do choose to enumerate, even where the government-level
  authorities above do not — a useful data point if the studio ever lets a Campaign
  writer import a custom starter word list rather than only typing their own.
- **The "up to X% off" / "at least" qualifier pattern** — flagged repeatedly across the
  copywriting-legal search results (§ "risky words" search, checked 2026-09-04) as its own
  named failure mode distinct from bare superlatives: a claim that is technically true
  but engineered to overstate the typical case. Worth naming as a DIFFERENT check from
  "vague superlative" if the Campaign checks ever grow a second claims-quality check —
  this one is about a qualifier hiding the real scope, not about an absolute word.
- **"Lifetime guarantee" specifically** carries its own named convention across multiple
  copywriting-law sources: it should not be offered unless practically fulfillable, and
  should carry its own stated limitation — a narrower, guarantee-specific case of the
  general "unsupported claim" problem, closer to a disclosure-line issue (§4 of the
  companion entry) than to a superlative-word issue.
- **NAD/BBB National Programs itself** is worth naming as a standing institution the
  studio's own help text could eventually point a Campaign writer toward (`nad.org`,
  the US advertising industry's self-regulatory body) — this pass did not verify its
  Arabic-market or UK/EU equivalent-body names beyond the ASA already covered in §2.
