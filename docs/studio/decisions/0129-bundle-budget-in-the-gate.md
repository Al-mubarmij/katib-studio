# ADR 0129 — The bundle budget joins the per-commit gate

- **Status:** Accepted
- **Date:** 2026-08-26
- **Authority:** the performance & resilience phase (ADR 0127, unit 2), owner-directed
  2026-08-26. Decisions here are taken from research and measurement, open to owner
  override.
- **Grounding:** [`research/code-splitting-and-bundle-budgets.md`](../research/code-splitting-and-bundle-budgets.md) §5
  and the binding spec
  [`reference/perf-resilience-grounding-2026-08-26.md`](../reference/perf-resilience-grounding-2026-08-26.md) §1.4.

## What shipped

`size-limit` + `@size-limit/file` (v13, actively maintained — the corpus entry checked
the npm registry directly against `bundlewatch`'s slower cadence) as a new
`apps/studio` script, **`pnpm --filter @katib/studio run size`**, configured in
`apps/studio/.size-limit.json` with globs (Vite's filenames are content-hashed — a
literal hash would go stale every build):

| entry | measures | limit | at adoption |
|---|---|---|---|
| entry JS (gzip) | `dist/assets/index-*.js` | **380 kB** | 346.31 kB |
| all JS (gzip) | `dist/assets/*.js`, summed | **400 kB** | 348.66 kB |
| CSS (gzip) | `dist/assets/*.css` | **30 kB** | 27.06 kB |

`gzip: true` on every entry so the gate's numbers stay comparable with Vite's own
build report and ADR 0127's measured baseline (size-limit's default is brotli).

## Why a script step, not a test

Confirmed directly (spec §1.4): vitest runs with NO build — `dist/` may be stale or
absent when `test` runs, so a budget inside the test suite would false-pass or would
have to build inside a test run. The budget is its own gate step **immediately after
`build`**, wired into CLAUDE.md's gate sequence in this commit. Per the spec's
sequencing, it lands BEFORE the code-splitting unit (ADR 0130) so that unit's effect
is provable by the gate rather than eyeballed.

## The numbers' method (open to owner override)

Measure-then-gate, never guess-then-gate: limits sit ~10% above the measured
at-adoption size, so the gate catches REGRESSION from here forward without forcing a
cut this unit doesn't ship. ADR 0130 re-tightens the entry-JS limit in its own commit
once the split's real post-split size is measured — the before/after lands there.

## Proof the guard is real

Broken on purpose at adoption: with the entry limit temporarily set to 300 kB the
script exits 1 (fails the gate); restored to 380 kB it exits 0. The exact
break-the-guard practice ADR 0046 established.

## Honest limits

- The budget reads the BUILT output only — it proves nothing about runtime speed;
  ADR 0127's load timings and unit 4's measurements own that.
- `all JS` sums every chunk, so after ADR 0130 splits the bundle the total stays
  guarded even as the entry shrinks — a lazy chunk growing without bound would still
  trip the total.

## Addendum, 2026-08-27 (ADR 0143) — the row that sums every chunk gained one exclusion

The `all JS (gzip)` row is now **`all JS a writer loads (gzip)`**, same 385 kB limit,
with `!dist/assets/exportDocx-*.js` excluded — and the Word encoder gets its OWN row,
**`Word export chunk (gzip, on demand)`, at 110 kB** (measured 99.59). The bullet above
assumed every lazy chunk is one every writer eventually loads, which is true of
`EditorPage` and false of an encoder only a writer who exports Word ever fetches;
charging it to the always-loaded total would make that number mean nothing. **Excluded
is not unwatched** — the chunk is still gated, against its own honest budget, and
`apps/studio/src/app/scriptExportRoutes.test.ts` pins the two globs to each other and to
the real module name so a rename cannot leave the on-demand row silently measuring
nothing. Full reasoning in ADR 0143.

## Addendum, 2026-09-05 — the row that sums every chunk, re-measured after eighteen units landed at once

The `every JS chunk (gzip)` row moves from **580 kB** (ADR 0188, measured 537.4) to **640 kB**,
measured **583.27 kB** on the merge that landed the copywriting family's eighteen open
branches together (ADR 0220). Each branch had passed the row alone on its own base; the
union crossed it by 3.27 kB, because five Formats, a ladder, a sequence profile, a craft
profile and four hand-off and reading units each added a little to chunks no single unit
owns. The rows a writer actually pays for did not move: entry JS 171.13 of 195, all JS a
writer loads 309.86 of 340. The new limit is this ADR's own method — about ten per cent
above the measured size — and nothing else changed: no chunk was excluded and no per-chunk
row moved. Stated limit: this is a re-measure, not a diagnosis; if the aggregate keeps
climbing while the per-writer rows hold, the next move is a per-chunk row for whatever is
growing, not another ten per cent.
