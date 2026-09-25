# The unmapped and the untapped: a discovery pass over the whole picture

Written 2026-09-25 by the main session. The owner: "we planned to do some things and forgot to think about other things, let's call them unmapped or untapped".

This is discovery research (ADR 0222 §6). Its method and quality are constrained here, never its conclusions. Find what nobody has thought about yet. Do not re-list what the plans already hold.

## The two kinds

- **Unmapped:** something a standard product of this kind needs, end to end, that no record covers. No roadmap row, ADR, open question, plan or pattern record holds it. It can be a whole area or a consequence of a decision already taken. For example, a choice made for one reason that has a cost nobody wrote down.
- **Untapped:** something the studio already has, derives or stores, that it does not use or that the writer cannot reach. That covers data it computes but never shows or hands off, a feature built but not reachable from any menu, a capability one project type has that another would gain from, and research on disk that never entered a plan.

## What the plans already hold (read these so you do not repeat them)

- `docs/studio/NOW.md` (the destination, §1, and where the studio stands, §2), `docs/studio/roadmap.md`, `docs/studio/FEATURE-REGISTER.md`.
- The open questions: `docs/studio/open-questions/` (A-*.md wait on the owner, B-*.md were left open).
- `docs/studio/reference/improvement-plan-2026-09-25.md` and the eight reports it names. These cover the defects, the speed work, the screens rebuilt on patterns, and the ranked features from other platforms.
- ADR 0236 (shared projects: units S-12 to S-17, then the walk) and its pattern records; ADR 0237 (every surface copies an established pattern).
- The podcast type (ADR 0238, being designed now from `docs/studio/reference/podcast-grounding-*-2026-09-25.md`).
- The list of ADR titles: `ls docs/studio/decisions/`. Open an ADR when a title touches an area you are checking.

## How to look

1. **The whole journey of a real person.** Follow the destination (NOW §1) through every step, for a new writer, a returning writer, a writer on a phone, an Arabic-only writer, a collaborator who was sent a link, and someone who leaves. The steps: finding the site; trying it; starting each project type; writing; saving and backing up; moving to another device; sharing; handing off; coming back months later; asking for help; reporting a problem; deleting everything. At each step, ask what a mature product of this kind does there (Google Docs, Notion, Figma, Scrivener, Final Draft, Ulysses, Substack, Descript) and whether the studio's records hold it.
2. **The running service.** Now that sign-in is open to everyone and shared projects live on the server (Cloudflare Workers, Durable Objects, D1, email sending), check what running it needs and whether any record holds it. That covers costs and quotas at each tier, backups of the server's data and a tested restore, monitoring and alerts, error reporting, abuse of open sign-in and of share links, email deliverability, rate limits, data retention, account recovery, and the privacy and terms pages matching what the service does. Read `apps/share/` and its `wrangler.jsonc`, and the public pages in `apps/web/`.
3. **The decisions' costs.** For each ADR taken in the last month (from ADR 0220 on), ask what it made necessary that no later record picked up.
4. **The untapped.** Read the code for what is computed and never shown (search `packages/core/src` for derived values and check whether `apps/studio/src` reads them). Read the feature register for recovered features no menu reaches. Look for capabilities one project type has that another would gain from. Check `docs/studio/research/INDEX.md` for research on disk that no ADR cites.
5. **Standards a product like this is held to.** Look only where a finding hinges on one: WCAG 2.2 AA beyond what the guards check, the browsers the studio supports, printing, the fonts for Arabic, keyboard use, screen readers in Arabic, and data protection law for users in the Gulf and the EU. Read `docs/studio/research/INDEX.md` before any web search, and reuse what is there.

## The limits the owner has set (never propose against them)

- No AI features now ("leave ai things now"). No auto-punctuation. No scores or grades.
- Never propose a gate, a hidden flag, a waitlist, an invite-only launch, a lawyer or a third-party review. Sign-in is open to everyone (ADR 0236 §5). "There is no lawyer."
- Nothing invented: every proposal names the established product or published standard it follows.
- No autosave in a writer's own project; a shared project saves as it changes (ADR 0011, ADR 0236).
- The YouTube video is the first project type, never the product (ADR 0154).

## What to return

For each finding: its kind (unmapped or untapped), a name for it, what is missing or unused, the evidence that no record holds it (the searches you ran, with their terms and the files searched), why it matters to a writer or to the running service, how a mature product or standard handles it (with its source address and the date read, or the file on disk), how serious it is (it loses work or money, it blocks a writer, it weakens trust, or it is a missed chance), and where it would sit in the plan. Group the findings by the journey step or area. End with the ten that matter most, ranked, each in one plain sentence.

Say "not found" rather than guess. A finding without evidence that the records miss it is not a finding.

## Working rules

- Read-only on the repository: no edits, no commits, no browser, no dev server, no install. Other agents are building in `.claude/worktrees/`; read only the main checkout.
- The shared web-search budget may be used up; if WebSearch fails, fetch pages directly by their known addresses with WebFetch.
- Write as you go to `/private/tmp/claude-501/-Users-monzirbashir-Downloads-deewan-local/0857b7be-7b95-499a-b331-0e27622cc31d/scratchpad/unmapped-untapped-2026-09-25.md`, headed with a provenance line (`**Provenance:** <your exact model name> · subagent · 2026-09-25`).
- Plain English, short sentences, no filler (`docs/studio/reference/ai-writing-signs.md`).
- Your final message: the first line is the exact model name your system prompt gives you; then the ten that matter most; then a table of every finding (kind, name, area, seriousness); then the file path.
