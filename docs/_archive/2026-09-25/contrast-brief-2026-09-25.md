# Every colour pair in both themes, against the published standard

Written 2026-09-25 by the main session. The owner, the same day: "the highlight color for dark mode is pretty messed up, its highly not visibly especially for people who have vision issues".

## What went wrong

The dark theme's highlight washes were fixed once before, after the owner reported them barely visible. The fix is in `packages/ui/src/tokens/warraq.css` (around line 283, the `--w-mark-*-wash` tokens) and is guarded in `colorContrast.test.ts`. That guard set a floor of 2.6:1 between a wash and the page. WCAG 2.2 SC 1.4.11 Non-text Contrast asks 3:1 for anything a person must see to understand the content. A highlight is that. So the fix was guarded at a number under the standard. The research behind it is `docs/studio/research/highlight-colors-in-dark-mode.md`. Read it, and `docs/studio/research/color-palettes-for-professional-creative-tools.md`.

## The owner's standing rule on colour

Read `/Users/monzirbashir/.claude/projects/-Users-monzirbashir-Downloads-deewan-local/memory/owner-color-thrice-rejected.md`. Three palettes were rejected. Terracotta is the standing accent. No colour may be picked by an agent. So every value you propose comes from a published palette or a product's own published values (Microsoft Word's highlight colours and what Word does to them in dark mode, Apple's system colours for dark appearance, Notion's dark-mode highlight colours, Material's dark theme guidance), each with its source, and then meets the standard. Where no published value meets the standard, say so and give the nearest published value and its ratio. Do not make one up.

## What to do

1. **Find every colour pair the studio draws**, in the light theme and the dark theme (`[data-theme='dark']` and the `prefers-color-scheme: dark` block for `auto`). Cover text on every surface; greyed and placeholder text; the Highlight mark and its six washes with text on them; the comment anchor; the selection; find matches; the marks the studio draws over words (on-screen text, quote card, shot row, keep as-is, pronunciation, breath, emphasis, Shorts); the focus ring; the borders of fields and buttons; status colours and their tints; links; the toasts. Read the tokens in `packages/ui/src/tokens/`, the marks in `packages/ui/src/` and `apps/studio/src/**/*.css`.
2. **Measure each pair's contrast ratio** by WCAG's own formula, and say which success criterion applies: 1.4.3 (4.5:1 for text, 3:1 for large text), 1.4.11 (3:1 for a highlight, a mark, a focus ring or a field's border against what is next to it), and 1.4.1 (colour is not the only sign). Where a mark sits on a wash, measure the text on the wash and the wash against the page.
3. **Find how established products keep a highlight visible in dark mode**: whether they keep the bright highlight and turn the text dark, or darken the highlight and keep the text light. Cover Word, Apple Pages and Notes, Notion, Obsidian and VS Code's find and selection colours, and Material's guidance, with their published values where they give them.
4. **Propose**, for every failing pair, the published value that meets the standard, with its source and its measured ratio. Propose the guard's floors at the standard's own numbers: 4.5:1 and 3:1, never below.

## What to return

Write to `/private/tmp/claude-501/-Users-monzirbashir-Downloads-deewan-local/0857b7be-7b95-499a-b331-0e27622cc31d/scratchpad/contrast-audit-2026-09-25.md`, headed `**Provenance:** <your exact model name> · subagent · 2026-09-25`. Include a table of every pair (theme, what it is, the two colours, the ratio, the criterion, pass or fail), then the precedents, then the proposals with sources, then the changes to `colorContrast.test.ts`.

## Working rules

- Read-only on the repository: no edits, no commits, no browser, no dev server, no install. Read only the main checkout at `/Users/monzirbashir/Downloads/deewan-local`.
- Read `docs/studio/research/INDEX.md` before any web search, and reuse what is there. If WebSearch fails, fetch pages directly by their known addresses with WebFetch. Keep every page you use, with its address and the date read.
- Compute the ratios with a script, and keep it in the scratchpad beside the file.
- Plain English, short sentences.
- Your final message: the first line is the exact model name your system prompt gives you. Then how many pairs fail in each theme, the worst five with their ratios, what the precedents do for a highlight in dark mode, and the file path.
