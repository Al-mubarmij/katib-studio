# The reading estimate, in a real browser — 2026-09-05

The look-pass behind ADR 0215. Driven with Playwright against a local production build
(`VITE_SMALL_SCREEN_GATE=1 pnpm --filter @katib/studio build`, then `vite preview`) in the
container's own Chromium, at 1280×800, on branch
`claude/katib-reading-estimate-gate-vhmdps` (stacked on ADR 0207's branch, so the Naming
sheet exists). The line sheet (ADR 0214), the strings sheet (ADR 0212) and the three ad
Formats (ADR 0206) are on branches this one does not carry; the registry sweep in
`honestClock.test.tsx` is what covers them, and it covered the ads in a throwaway worktree
carrying all three branches before this branch was cut.

Read at each step: how many `.ed-statusbar-clocks` items the bar carries, what the first
one says, how many Inspector rows are keyed `Time`, and what the length ticker beside the
clocks reads.

| Document | clocks items | clocks text | `Time` rows | length ticker |
|---|---|---|---|---|
| YouTube video ▸ Script (`run-min`, tempo 150) | 1 | `Reading ≈ 0 min` | 1 | `11 words · 0 min run` |
| Campaign ▸ Message (`words`, tempo 240) | 1 | `Reading ≈ 0 min` | 1 | `4 words · 0 min` |
| Campaign ▸ Newsletter (`read-min`, tempo 240) | 1 | `Reading ≈ 0 min` | 1 | `4 words · 0 min read` |
| Campaign ▸ Naming sheet (`lines`, NO tempo) | **0** | — | **0** | `1 word · 2 lines` |

The `≈ 0 min` on the first three rows is honest and unchanged: those documents hold a
sentence each, and a sentence really does round to nothing at 150 or 240 words a minute.
What the pass is looking for is the ITEM, not the number — the three Formats that state a
pace keep their clock, and the one that states none no longer has a clock to be wrong in.

The last row is the whole change. Before it, the same sheet read `Reading ≈ 0 min` in the
bar and `Reading ≈ 0 min` in the Inspector's Time row, with the method line "Counted from
your words: reading at 240 words a minute" — a pace the Naming sheet's own declaration
says is meaningless for it. The ticker still reads what the sheet IS measured in.

**Route taken.** New project ▸ YouTube video → typed into the canvas → read the bar.
New project ▸ Campaign → typed into the Message → read → `File ▸ Add document ▸ Add
document from Message ▸ Newsletter` → read → `File ▸ Add document ▸ Add a Naming sheet` →
typed one name → read. The derive submenu had to be driven from the Message rather than
from the Naming sheet, because it reads the OPEN document's source role (ADR 0167).

**Not covered here, and not claimed:** phone width, Arabic, and the dark theme. Nothing in
this change is language- or width-dependent — the condition is read from pack data before
any string is rendered — but the pass did not drive them.
