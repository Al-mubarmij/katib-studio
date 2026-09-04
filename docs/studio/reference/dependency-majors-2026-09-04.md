# The three dependency majors, decided — 2026-09-04

**Provenance:** claude-opus-5 · main session, with claude-sonnet-5 subagents for the
registry, changelog and tarball fetches · 2026-09-04.

Dependabot opened nineteen pull requests on 2026-09-04 (ADR 0176 explains why nineteen,
and what changed so it does not recur). Three of them are major upgrades, which the merge
queue does not take on trust. This note is the decision on each, and the evidence behind
it.

Every verdict answers the owner's three questions, in his order: **does it augment the
user, does it follow the studio's soul and purpose, is it verified and grounded.** A
toolchain upgrade rarely touches a writer directly, so the first question is answered
honestly rather than stretched: a current, supported toolchain is what keeps the studio
buildable and the gate meaningful, and that is the whole of its claim on the writer.

The gate is the judge, as always: `pnpm -r typecheck` · `@katib/core` tests ·
`@katib/studio` tests · lint · build · size · feature-register · `git diff --check`.

---

## 1. `typescript` 5.9.3 → 7.0.2 — **HOLD**

Supersedes Dependabot PRs **#22** (root, complete) and **#29, #30, #34, #35, #37** (the
per-package duplicates).

### What TypeScript 7 is

Not a routine major. It is Microsoft's from-scratch native port of the compiler, written
in Go (the staging repository was `microsoft/typescript-go`); TypeScript 6.0 is the
explicit transition release toward it. `latest` on npm is `7.0.2`, published 2026-07-08,
shipping nineteen platform-specific native binaries the way esbuild does. Verified from
the npm registry and the TypeScript team's own repositories on 2026-09-04.

### Why this repository cannot take it

Two blockers, each independently sufficient, both checked against shipped artifacts
rather than release prose.

**The classic compiler API is no longer the default export.** Extracting
`typescript-7.0.2.tgz` shows `import ts from 'typescript'` now resolving to a three-line
`lib/version.cjs` exporting `{ version, versionMajorMinor }`. `createSourceFile`,
`forEachChild`, `SyntaxKind` and the `isXxx` guards have moved to `typescript/unstable/ast*`
subpaths. Four of this studio's own guard tests import exactly that surface and call
exactly those functions: `vocabulary.test.ts`, `patterns.test.ts`, `titleAttribute.test.ts`
and `standingProse.test.ts`. Those tests are the mechanism ADR 0039 and ADR 0046 rest on —
the reason written rules hold here at all.

**typescript-eslint does not support it.** The locked
`@typescript-eslint/typescript-estree@8.67.0` and the current `typescript-eslint@8.69.0`
both declare `peerDependencies: { typescript: ">=4.8.4 <6.1.0" }`. TypeScript 7.0 is
outside that range, and so is 6.1. `pnpm --filter @katib/studio lint` uses typed linting
(`parserOptions.project` in `apps/studio/eslint.config.js`), so lint is not merely noisier
under TS 7 — its parser refuses the compiler.

Smaller items found and worth keeping: `types` now defaults to `[]` rather than loading
everything, which affects `packages/core`, `packages/ui` and `packages/packs` (none sets
`types` explicitly; `apps/studio` does); `baseUrl` is deprecated as a resolution root, and
`apps/studio` sets it, though only as a `paths` prefix, which the release notes name as
the low-risk case; and `skipLibCheck`, set repo-wide, changes behaviour in 7.0 so
declaration conflicts error at all sites. The 6.0 deprecations that would have bitten —
`outFile`, `moduleResolution: node`, `module: amd|umd|systemjs`, `target: es5` — appear in
no tsconfig here.

### The evidence from the repository's own CI

PR #22 is the complete root bump, five manifests and the lockfile. Its `gate` check run
failed, and the failing step is **`typecheck`**. Nothing was guessed.

A local trial of the bump was started and then stopped part-way, on purpose: CI had
already run the identical change on the identical commit and returned the answer, and the
sandbox's four cores were needed by the trial that was still an open question. So the
verdict here rests on the peer ranges, the published tarball, and PR #22's own check run —
not on a local gate run, which was not completed and is not claimed.

### The three questions

- **Augments the user?** No. It is faster type-checking for a repository whose builds go
  through Vite and Astro, not `tsc`; `tsc` here is `--noEmit` only.
- **Follows the soul and purpose?** Taking it would mean rewriting four architecture-guard
  tests against an `unstable/` API and dropping typed linting. Those guards exist because
  this project learned that written rules do not hold and executable ones do. Trading them
  for a compiler rewrite is the wrong direction.
- **Verified and grounded?** Yes, and the answer is no. Peer ranges read from the packages
  themselves, the API change read from the published tarball, the failure read from CI.

### What would change this

typescript-eslint publishing a release whose peer range admits TypeScript 7, and the
compiler API the guard tests use leaving `unstable/`. Neither is speculative work this
repository should do ahead of the ecosystem. Revisit when the first happens.

---

## 2. `@types/node` 22.20.1 → 26.4.0 — **HOLD**

Supersedes Dependabot PRs **#24** (root, complete) and **#27, #31** (duplicates).

### The one fact that decides it

`@types/node` major numbers alias Node.js major numbers one to one; only 18, 20, 22, 24,
25 and 26 have ever been published, matching the real Node lines. So `@types/node@26`
describes Node 26.

**This repository runs Node 22.** `.github/workflows/gate.yml` pins
`actions/setup-node@v4` with `node-version: 22`; both `apps/studio/package.json` and
`apps/web/package.json` pin `"@types/node": "^22.13.1"`; the lockfile resolves 22.20.1; no
`engines` field and no `.nvmrc` exist to say otherwise. Node 22 is in Maintenance LTS until
2027-04-30. Node 26 entered Current on release and does not reach LTS until 2026-10-28.

Typing a codebase against a runtime it does not execute on is a defect whether or not the
gate goes green: it lets TypeScript accept Node 26 APIs that are absent at run time, and it
lets DefinitelyTyped signature changes reject code that Node 22 runs correctly. Nothing
proposed here raises the runtime — the Dependabot pull requests touch types only.

Verified diffs between 22.13.1 and 26.4.1, read from the tarballs (DefinitelyTyped keeps no
changelog for this package; the file is a 404): the minimum TypeScript rises 5.0 → 5.6,
which this repository satisfies at 5.7.3; `undici-types` is major-bumped `~6.20.0` →
`~8.3.0`, which is where `fetch`, `Request`, `Response`, `Headers`, `FormData` and
`WebSocket` globals come from and the likeliest source of real breakage; the `compatibility/`
shim directory is gone, harmless at TS 5.7; and `dom-events.d.ts` is replaced by a
`web-globals/` directory.

### The gate is green, and that is not enough

The bump was tried on its own branch: `"@types/node": "^26"` in the two manifests that
declare it, `pnpm install` (resolving 26.4.1), then all eight gate commands. **Every one
passed**, with byte-identical build output and identical size-limit numbers, and no code
change of any kind. One flake appeared in `patterns.test.ts` under full-suite load and
reproduced identically on the unbumped baseline, so it belongs to neither branch.

So this is not held because it breaks. It is held because it would be **untrue**: the
types would describe Node 26 while CI, and every build script they type, run on Node 22.
A green gate cannot detect that, because the mismatch has no compile-time symptom — it
appears the first time someone writes a Node 26 API that type-checks and is then absent at
run time. The guard rail is the thing the bump removes, which is why a passing gate is
evidence and not permission.

### The three questions

- **Augments the user?** No, and worse: it would make the type system describe a runtime
  the writer's app never touches.
- **Follows the soul and purpose?** No. "Verified and grounded" is a property of the build
  too, and types that do not match the runtime are neither.
- **Verified and grounded?** Yes. The Node version is read from four files; the alias
  between `@types/node` majors and Node majors is read from the registry's own published
  version list.

### What would change this

Moving the repository to a newer Node LTS, deliberately, as its own unit: `setup-node`,
an `engines` field, the Cloudflare runtime, and these types together, in that order. Then
the matching `@types/node` major follows the runtime rather than leading it. That unit is
worth doing and is named here so it is not lost; nothing forces it yet, since Node 22 is
supported until 2027-04-30. Until then `@types/node` stays on `^22`, which DefinitelyTyped
still patches — its last 22.x release was 2026-07-08.

---

## 3. `eslint-plugin-react-hooks` 5.2.0 → 7.1.1 — **HOLD**

Supersedes Dependabot PRs **#25** (root, complete) and **#28** (duplicate).

### What the version actually changes

`apps/studio/eslint.config.js` spreads the plugin's own preset by name:
`...reactHooks.configs.recommended.rules`. That one line is the whole wiring, and it is
why this bump changes behaviour without changing a single line of configuration.

Read from the published packages themselves, not from prose: at **5.2.0 and 6.1.1** the
`recommended` preset holds **two** rules — `rules-of-hooks` at error, `exhaustive-deps` at
warn. At **7.0.0** it holds **seventeen**: the entire React Compiler validation family
moved into plain `recommended`, where 6.x had kept it behind the opt-in
`recommended-latest`. The current `7.1.1` holds sixteen, thirteen of them defaulting to
error. ESLint's peer range is unchanged at `^9.0.0`, so nothing forces an ESLint bump, and
the Node floor of `>=18` is already met.

### What it costs here, measured

The bump was applied in a scratch worktree — `^7.1.1` in the one manifest that declares it,
`pnpm install`, then the gate. Typecheck passes. **Lint fails with 156 errors across 31
files.** By rule:

| rule | errors |
|---|---|
| `react-hooks/refs` | 110 |
| `react-hooks/set-state-in-effect` | 36 |
| `react-hooks/immutability` | 8 |
| `react-hooks/exhaustive-deps` | 2 |
| `react-hooks/use-memo` | 1 |
| `react-hooks/static-components` | 1 |

`EditorPage.tsx` carries 36 of them on its own; `InspectorTab.tsx` 11,
`FormattingToolbar.tsx` 10.

The two `exhaustive-deps` entries are not new findings. They are
`// eslint-disable-next-line react-hooks/exhaustive-deps` comments that version 7 no longer
needs, reported as errors because this repository treats a stale directive as one
(ADR 0046). Deleting two comments closes them. The other 154 are the compiler family
arriving for the first time.

### Why this is held rather than taken

This studio does not use React Compiler — there is no `babel-plugin-react-compiler` in the
tree — so 154 findings would arrive against hand-written React that was never authored
under those constraints. There are three ways to respond and only one of them is honest.

Fixing all 154 is not a dependency bump; it is a refactor of 31 files, including the
editor page, and it would ride into main under a `chore(deps)` heading. Narrowing
`recommended` down to the two rules the repository runs today would get a green lint in
one line, and it is exactly the move this project has already decided against: rules are
not switched off in the config to make a build pass (ADR 0046). What is left is to hold
the bump and say what the findings are.

And they are worth saying, because they are not noise. `set-state-in-effect` names a
pattern that costs a second render pass on every occurrence. `refs` names reads and writes
of `ref.current` during render, which is what breaks under concurrent rendering. Some of
the 154 will be false alarms against a codebase that does not run the compiler; some will
be real. Nobody knows which yet, and a dependency pull request is the wrong place to find
out.

### The three questions

- **Augments the user?** The bump on its own, no. The findings underneath it, possibly
  yes — a second render pass and a torn ref are things a writer feels as the editor
  stuttering. That is an argument for reading them, not for merging them unread.
- **Follows the soul and purpose?** Holding does. Both alternatives break something the
  studio decided on purpose: one hides a rule in the config, the other lands a 31-file
  refactor as a dependency update.
- **Verified and grounded?** Yes. The preset sizes were read by loading the published
  packages; the 156 errors are a real lint run in a real worktree, broken down by rule
  above.

### What would change this

A triage unit of its own: run the 7.x preset, read the 154 findings, fix the real ones,
and record any deliberate exception the way ADR 0046 requires — at the site, with its
reason, never as a rule switched off in the config. The bump lands at the end of that
unit, not before it. **This is the follow-up worth doing**, and it is the only one of the
three holds where the held thing is pointing at something in our own code rather than at
the ecosystem.

---

## What this means for the queue

Nothing is adopted. All three majors are held, each for a reason that is written down and
each with a stated condition for revisiting. The five Dependabot pull requests that
proposed them can be closed unmerged:

| held | close | reason in one line |
|---|---|---|
| `typescript` 7 | #22, #29, #30, #34, #35, #37 | typescript-eslint excludes it and the guard tests use the API it moved |
| `@types/node` 26 | #24, #27, #31 | the repo runs Node 22 |
| `eslint-plugin-react-hooks` 7 | #25, #28 | 156 lint errors that deserve a unit, not a bump |

The eleven per-package duplicates (#26–#32, #34–#37) were never mergeable at all; ADR 0176
explains why and stops them recurring.

Two follow-up units are named above and neither is scheduled here: **move the runtime to a
newer Node LTS deliberately**, and **triage the React hooks findings**. They are recorded
so they are not lost to omission (ADR 0008).
