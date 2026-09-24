# ADR 0237 — A surface copies an established pattern, word for word

- **Status:** Accepted (2026-09-24, on the owner's order that day: "the account setup is totally made up as well, i shouldn't be telling you in every small thing you build not to invent solve thid from its roots", then, on how: "you can get the layouts from anywebsites that's concerend with ui and ux you don't have to visit the same website and go through the steps, the thing is you don't invent and stand on shoulders of giants"). Supersedes in part ADR 0046's addendum of 2026-08-21: a surface's precedent is no longer proved by citing a research entry or an ADR, only by a pattern record.
- **Date:** 2026-09-24
- **Numbering:** 0237, claimed on the `adr-numbers` ledger from the branch `unit/first-hand-captures` before this ADR was written (ADR 0185).
- **Builds on:** ADR 0046 (the rules enforce themselves, and its precedent table), ADR 0222 §3, §4 and §5, ADR 0236.
- **Answers:** the class of defect behind every invented surface; roadmap row T1 carries its first units.
- **Evidence:** `reference/shared-projects-invention-audit-2026-09-24.md`, part 2 especially: eight surfaces whose named precedent the grounding never contained.

## Context

Since 2026-08-21 a writer-facing surface has had to name its precedent and cite the file that checked it (`precedents.test.ts`). The rule held its form and missed its point. A citation could be a research entry built from help pages, which say what a feature does and not what its screen shows, or an ADR number, which is the session's own words. So a builder handed "Google Docs' share dialog" or "Notion's sign-in" filled every gap with its own guess, and the guard passed it.

On 2026-09-24 the owner found "Stop sharing" invented. The audit that followed found 21 more shared-project behaviours without a precedent, and eight surfaces whose claimed precedent the grounding never contained. The owner then found the whole account setup made up, and ruled that this is fixed at the root. When the session's first answer turned literal (visit each product and walk its steps, or ask the owner to show the screens), the owner corrected it: the layouts are published, take them from the sources that are about UI and UX, stand on the shoulders of giants.

## Decision

1. **A pattern record comes first.** Before a writer-facing surface is built or changed, the established pattern it follows is written down as a pattern record, `docs/studio/reference/patterns/<pattern>.md`. The layout and the words come from published sources about UI and UX: design systems' pattern pages (GOV.UK, Material, Apple's Human Interface Guidelines, Atlassian, Shopify Polaris, IBM Carbon and their like), galleries of real products' screens (Mobbin, Page Flows and their like), UX research (Nielsen Norman Group, Baymard), or a product's own documented screen. The record's head names the pattern, its sources with their addresses, and the date. Its body lists, in the order the pattern shows them, every element: its kind (heading, text, field, button, link, menu item, toggle, other control), its words, and what it does; then the steps from one screen to the next. Where the sources agree, the record follows them; where they differ, it says which it follows and why.
2. **The surface copies the record.** A build brief hands the builder the record, never only a product's name. Every element the surface shows maps to an element of the record. Where the studio must differ (a word the vocabulary table reserves, a studio rule such as greyed-not-hidden, the Arabic chrome), the record's Differences table names the element, the reason and the ADR or owner ruling behind it. Nothing else may differ. An element no source gives is cut, never guessed.
3. **The guard checks it.** In `precedents.test.ts`, a surface's `Precedent:` line cites a pattern record, which must exist and carry the three facts of its head. Every piece of visible text in the surface file (JSX text, `aria-label`, `title`, `placeholder`, `alt`, `label`, and string literals shown in the markup or passed to a notice) appears in its record's Elements or its Differences, or the test fails naming the words. Surfaces built before this rule sit in a frozen list that can only shrink, each row naming the unit that will record and rebuild it.

## Units

| # | Unit | State |
|---|---|---|
| C-0 | The record format (`reference/patterns/TEMPLATE.md`, one row per record in `reference/INDEX.md` under Pattern) and the guard of point 3 in `precedents.test.ts`: an empty list of surfaces that cite a record, a frozen list of 45 surfaces held at exactly its ceiling, each row naming its unit; proved by breaking it three ways (a word the record lacks, a missing head fact, the list over its ceiling) | landed 2026-09-24 |
| C-1 | Pattern records for the account setup, from the pinned brief `reference/patterns-brief-c-1-2026-09-24.md`: seven records in `reference/patterns/` (sign-in with an emailed code, with Google, and when an app works signed out; the first-time name; the account menu; account settings; notification settings), written from GOV.UK's design system and One Login, tldraw's own sign-in (a browser app that works signed out with an emailed code, the studio's own case), Auth0, Clerk, Google's branding rules, Apple's guidelines, NN/g and the products' help pages; the main session's Differences: the studio's name in the heading, "project" for "file", and one notification choice per person | landed 2026-09-24 |
| C-2 | The account setup rebuilt from C-1's records, each window leaving the frozen list | planned |

ADR 0236's units S-12 to S-17 each begin with their own pattern records under this rule.

## Consequences

- The guard proves that each word written in a surface's markup traces to a record. It does not see text kept in a variable or passed through a prop it does not read, so a brief says a surface's words are written where they are shown. It cannot prove that the record is true to its sources, or that the layout keeps the record's order; the main session's look in a browser, beside the record, does that before a surface lands.
- Research keeps its place for how things work underneath (ADR 0222 §4); a pattern record is about what the person sees.
- The frozen list is a statement of what is not yet recorded, not an excuse: a row that outlives its unit fails as stale, ADR 0046's own mechanic.
- CLAUDE.md's working rule still names ADR 0046's addendum for "one surface, one named precedent"; the session may not edit CLAUDE.md, so the owner is asked to point it here (open-questions A26).
