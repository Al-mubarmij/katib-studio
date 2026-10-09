# Asking Jev: the commands

Jev answers one narrow question about a short text with a number from 0 to 1, in about half a second. Each question below was measured on this repo's own text first; the numbers are in `tools/studio-jev.questions.json`. The key is read from `~/Downloads/tandem/.env` when the command runs. Never print it or copy it.

## The commands

Text goes in on stdin, or as file names after the set. `--lines` asks about each line by itself. `--json` prints JSON.

| You have | Command |
|---|---|
| Strings a writer or a visitor will read | `pnpm run -s studio:jev aiwriting --lines < strings.txt` |
| A report or a question for the owner | `pnpm run -s studio:jev jargon --lines < report.txt` |
| A claim and the proof for it | `echo '{"claim":"...","proof":"..."}' \| pnpm run -s studio:jev claims` |
| A question about what a running screen holds | `pnpm run -s studio:jev-screen --url <url> --expect "There is a button named Share" --device phone` |
| A failed test's output | `pnpm run -s studio:jev flake < failure.txt` |
| A commit subject | `echo "feat(studio): ..." \| pnpm run -s studio:jev form` |
| A list of changed files | `git diff --name-only HEAD~1 \| pnpm run -s studio:jev share` |
| New `LOG.md` rows | `pnpm run -s studio:jev logline --lines < rows.txt` |

`pnpm run -s studio:jev --list` prints the sets.

## What an answer looks like

```
jev jargon: rule: code names or record numbers · jargon: yes 0.95 · 689 ms · The CRDT relay rejects a stale vector in projectRoom.ts (ADR 0235).
jev jargon: rule: no · jargon: no 0.24 · 503 ms · You can now open a shared project on your phone.
jev aiwriting: rule: no · reads as AI-written: unsure 0.33 · 1073 ms · Paste the research document here.
jev jargon: rule: no · jargon: not answered (switched off) · 0 ms
```

`rule:` is a check in code, free and exact. After it comes Jev's answer and its number. The last four sets answer by rule alone and never call Jev.

## What to do with it

- **yes**, from the rule or from Jev: re-read that line and fix it. `aiwriting`: read it against `docs/studio/reference/ai-writing-signs.md`. `jargon`: rewrite it from the user's seat, what they will see and do. `claims`: run the missing check, or cut the claim down to what the proof shows.
- **no**: carry on. For `aiwriting` a "no" clears nothing; you still read your strings.
- **unsure**: Jev's number is between 0.3 and the question's threshold. Decide yourself, as you would have without it.
- **not answered**: no key, no network, or no reply in 2 seconds. It is not a "no". Carry on as you would have without it; the command still exits 0.

Nothing is landed, reverted or reported on Jev's answer alone.

## How good each one is

| Set | Measured on | Result |
|---|---|---|
| `aiwriting` | 64 interface strings | Jev at 0.5: precision 90%, recall 81 to 84%. Rule or Jev: recall 88 to 91%, 3 false alarms of 32. Interface strings only; it over-flags record prose. |
| `jargon` | 44 lines of the records | Jev at 0.7: precision 95 to 100%, recall 95%. Rule or Jev: recall 100%. |
| `claims` | 34 written pairs | Jev at 0.8: precision 88 to 94%, recall 88%. A second opinion only. |
| `screen` | 40 statements over six screens | 40 of 40, twice. It reads the words and controls of a screen, never its layout, colour or size. |
| `flake`, `form`, `share` | 33, 48 and 47 rows | The rule is right on all of them. Jev matched or did worse, so it is not asked. |

A new question needs thirty labelled rows from this repo and its numbers in the config first. `pnpm run -s studio:jev-bench <set>` measures one.
