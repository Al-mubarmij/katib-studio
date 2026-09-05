# The language equality standard — القانون

_**Where this law lives now:** [ADR 0183](../../../decisions/0183-the-language-equality-law-is-the-studios.md)
states it as the studio's law and amends the Charter's principle 7 to match; ADR 0151 already
carries its website half, with `apps/web/scripts/parity-gate.mjs` as its executable guard. This
file stays as written and is the source the law is quoted from._

_Workstream A of [the 360](01-THE-360-PLAN.md), and the law every other document defers to. Sources for every checked claim: [11-GROUNDING.md](11-GROUNDING.md)._

**العربية والإنجليزية في هذا الاستوديو سواء. لا لغةَ أصلٌ ولا لغةَ ترجمة.**
**Arabic and English are equals here. Neither is the original; neither is the translation.**

---

## 1. The principle, stated so it can't be bent

Equality is **structural**, not cosmetic. A site can have beautiful Arabic pages and still be unequal — if English gets the shorter URL, the preloaded font, the first screenshot, the fresher page, the real writing while Arabic gets the rendered translation. So the standard binds structure, not sentiment:

1. **Structural equality from the first commit; content parity from the bilingual release onward.** The owner's decision (2026-08-28): launch ships English content first, Arabic follows in the next release — but the *system* is equality-ready from day one, so Arabic arrives by slotting into an already-equal structure, never by patching one. Concretely: English launches at `/en/` even while it is alone — it never takes the bare root, because a "temporary" root is how the other language becomes the patch forever (old shared links would keep the short English URL for good). The readiness test is mechanical: **when the Arabic release lands, zero URLs change, zero redirects are added, zero layouts are reworked.** If adding Arabic requires touching anything structural, the structure was unequal. From the bilingual release onward, the full rule binds every release: **ships in both, or ships in neither.**
2. **No default language.** Nothing in the system — URLs, code, configs, fallbacks — encodes "the main language" with "the other language" beside it. Shipping English content first is a *sequence*, not a hierarchy; the structure never records it. Where a data structure forces an order, the order is documented as arbitrary.
3. **Authored, not translated.** The Arabic pages are written in Arabic, for Arabic readers, by (or finally through) a native writer — you. The English pages likewise. They say the same true things; they are not word-for-word mirrors, because good Arabic prose and good English prose are built differently. Machine translation is never release evidence — the same flag the app's own catalogs carry. This is also *why* the staged launch is the honest shape: rushing first-pass Arabic out on launch day to satisfy a checkbox would violate this rule; authoring it properly for a named next release satisfies both.
4. **Honesty about the seams.** During the English-first period, the site says so plainly — the Arabic release is announced with its real status (and a date once one exists), never hidden and never pretended. And where true symmetry is genuinely impossible or costly (slugs are the one real case — §3), the asymmetry is named, decided by the owner, and recorded — never slipped in silently.

Precedent that this is not utopian: **the UN runs all six of its official languages, Arabic among them, behind equal path prefixes — `un.org/ar/`, `un.org/en/` — with no bare-root language** (fetched and confirmed 2026-08-28). The pattern Katib needs already runs at the largest institutional scale there is.

## 2. URLs and routing

- Every public page lives at `/ar/...` and `/en/...`. **No content page exists at an unprefixed path.** English at `/en/` — never at `/` — from the very first deploy, including the English-only period.
- The root `/` is the **language gate**: the edge Worker reads the visitor's preference cookie, else `Accept-Language`, and redirects (302) to `/ar/` or `/en/`. Confirmed supported: Cloudflare's `run_worker_first` runs the Worker before static assets — scope it to the root path so ordinary asset requests stay on the free static path (that scoping is our inference, not Cloudflare's stated recommendation; grounding file, topic 5). During the English-only period the gate simply 302s everyone to `/en/` — the machinery is live from day one; the Arabic release changes its routing table, not its existence.
- Auto-detection is a *convenience*, never a *trap* — the industry's documented anti-pattern is detection as the only mechanism. So: a language control on **every page**, linking to the *equivalent page* (not the other homepage), each language named in itself — **العربية · English** — never flags (flags are countries; these are languages), and choosing sets the cookie. During the English-only period the control shows **العربية** with its honest status (a real date once one exists) rather than disappearing — the site wears its own next release openly.
- For visitors and crawlers that match neither language, the root serves a minimal chooser: two links of identical visual weight. Google's own guidance names language-selector roots and auto-redirecting homes as exactly what `x-default` was designed for (confirmed, Search Central, 2026-08-28).
- `hreflang` on every page: `ar` and `en` alternates pointing at each other, `x-default` pointing at `/`. Self-referencing canonical per language version. The sitemap carries both trees, whole.
- 404s, 500s, offline pages: bilingual or language-aware — an Arabic reader lost on the site is not lost in English.

## 3. Slugs — the one honest tension, surfaced not buried

Perfect symmetry says: if `/en/product` is a readable English word, `/ar/…` should be a readable Arabic word (`/ar/المنتج`). The research (topic 3) found the real-world cost, consistently documented: Arabic-script slugs percent-encode the moment they're copied into email, chat, logs, or older tools — `%D8%A7%D9%84…` — and even Arabic-first publications commonly compromise on Latin slugs.

Three honest options, decision **D4** in [10-OWNER-DECISIONS.md](10-OWNER-DECISIONS.md):

- **(a) Arabic slugs on `/ar/`** — maximal equality; readable in every modern browser bar; ugly when pasted into non-decoding contexts.
- **(b) Latin slugs on both** — what most Arabic publications actually do; robust; but the Arabic reader's URL speaks English, which is exactly the quiet hierarchy this standard exists to refuse.
- **(c) Minimal shared paths** — keep the launch IA so small (six short routes) that slugs are nearly invisible: `/ar/studio`, `/en/studio`… equal by being equally neutral.

**Recommendation: (a)**, with eyes open. The pasted-URL ugliness is real but shrinking (modern chat and mail clients decode), the launch site is six pages (not thousands of article permalinks), and choosing Latin "for practicality" on day one is how every "temporary" inequality becomes permanent. If a specific channel proves hostile, short neutral share-URLs can be minted per campaign without changing the canonical structure. Your call — it's the one place the standard bends to the world, and it should bend by your hand or not at all.

## 4. Typography and design

- **Both scripts get a deliberate face.** English editorial text wears Newsreader (already the studio's Latin face). Arabic editorial text wears a face chosen with the same care — candidates and the pairing decision in [04-BRAND.md](04-BRAND.md) §4 (Amiri and Markazi Text lead the open-source field; the product already ships Noto Naskh Arabic for content). What is forbidden: Arabic falling back to a system font while English paints branded.
- **Equal loading care.** Self-hosted, subset, preloaded — symmetrically. If the English hero font gets a preload, the Arabic hero font gets a preload. Measure first paint for both on a throttled connection; a branded-English/system-Arabic flash is a release blocker, not a polish item.
- **Per-script tuning is equality.** Arabic at the same nominal px reads smaller and tighter than Latin; give it the size and line-height it needs (typically one step larger, more leading). Equal outcomes, not equal CSS values.
- **The layout mirrors.** One layout in CSS logical properties (`inline-start`, not `left`), `dir` set per language tree, icons that imply direction mirrored per the corpus's own rule (Material + Apple agree: arrows that mean forward/back mirror; clocks and physical objects don't — already researched in `rtl-and-localization.md`). Enforced mechanically: Stylelint's built-in `property-layout-mappings` rule on the site package from the first commit.
- **Design reviews run in both directions.** Every visual pass looks at the Arabic pages as originals, not as "did the flip break anything." The Arabic page gets designed *first* at least half the time — alternate deliberately, so the design habit never re-grows a primary language.
- **Numerals and dates** follow each language's own conventions consistently (decision recorded once, applied everywhere — Eastern Arabic numerals vs. Western digits on `/ar/` is a style decision for you as the Arabic writer; the standard only demands consistency).
- **Length elasticity.** Layouts absorb ±40% text length without breaking, because parallel prose is never the same length. No design gets approved on one language's text alone.

## 5. Content parity — the full inventory

The rule covers everything a person can encounter, not just pages. It binds in full from the bilingual release onward; during the English-first period, every row below is *built ready* (the OG pipeline can generate Arabic cards, the screenshot set includes the Arabic-work captures, the templates hold both) so the Arabic release fills slots instead of building machinery:

| Surface | Parity requirement |
|---|---|
| Pages and navigation | Every route, both languages, same release |
| Titles, meta descriptions | Authored per language, never transliterated |
| OG / social-share images | Generated per language — Arabic card for the Arabic page, verified in real share debuggers |
| Screenshots | Equal count and prominence; `/ar/` shows the studio doing Arabic work, `/en/` English work — and the *mixed-direction* screenshots (the product's real magic) appear on both |
| The sample packet | The proof project is bilingual by nature — its handoff page presents both languages as the packet itself does (the app already ships bilingual Arabic hand-off filenames, ADR 0107) |
| The Standard document | Published in both languages, versioned together — one version number, two authorings |
| Help articles | Both languages; the Arabic help is not a translation of English instructions but instructions written for an Arabic writer (keyboard sections literally differ) |
| Legal pages | Both languages; legally reviewed in the language that binds (state which governs — an honesty note on the page, in both) |
| Emails | Replied to in the language they arrive in; any template authored RTL-correct and tested in real clients |
| Error/offline/404 pages | Bilingual or language-aware |
| Social profiles | Bios bilingual; pinned content alternates or pairs |
| YouTube metadata | Titles/descriptions in the video's language, with the other where it serves viewers ([08](08-YOUTUBE.md)) |
| Release notes / changelog (when it exists) | Both, same day |
| Search | Both trees submitted and verified in Search Console; Arabic queries thought about as Arabic (people search «كتابة سكربت», not "script writing" transliterated) |
| Analytics (if approved) | Read per-language; a traffic report that only ever gets looked at in English aggregate will quietly re-rank the languages |

## 6. The parity gate — mechanical, per release

Written rules did not hold in this project's history; executable ones did (ADR 0046's whole lesson). So the standard ships as CI, specified in [03](03-WEB-AND-DEPLOYMENT.md) §2. The gate has two modes, switched by one flag the Arabic release flips: **readiness mode** (English-first period — structure rules enforced: no unprefixed routes, hreflang/x-default wiring present, logical CSS, pairing machinery in place) and **parity mode** (bilingual and thereafter — everything below):

- content pairs (`pairId`) resolve in both languages or the build fails;
- per-page `lang`, `dir`, canonical, both hreflang alternates, localized title/description/OG present or the build fails;
- both sitemap trees complete or the build fails;
- physical CSS properties fail Stylelint;
- plus the human half no gate replaces: the Arabic read by a native (you), the RTL visual pass, the screen-reader smoke in both languages ([03](03-WEB-AND-DEPLOYMENT.md) §8).

## 7. The app, honestly

The standard binds the *public surfaces* now. Inside the app, today's truth is: **content** is fully bilingual with real bidi (that's the product's core), **chrome** is English-first with first-pass Arabic catalogs awaiting your native verification (§A12), and the RTL-chrome groundwork is already researched and staged in the repo's corpus (logical-CSS enforcement, `desktop-ar` test pattern, the icon-mirroring rule). The site states exactly that — plainly, with no overpromise — and the app-chrome Arabic work is a scheduled workstream with a date you set (decision D11), not a shrug. The one sentence the site must never contain: any implication that the interface is fully Arabic today.

## 8. Beyond the site

This folder holds the standard, but the standard outlives the folder: it applies to the campaign posts ([07](07-SOCIAL-CAMPAIGN.md) — the rooms differ in language *mix* by audience, never in care), the YouTube channel ([08](08-YOUTUBE.md)), the packet samples, the press/media kit, and eventually the product chrome. When the site work lands in the repo, this standard lands with it — as an ADR, with the parity gate as its executable guard, and the grounding file's findings as corpus entries — in the same commit, per the house rules.
