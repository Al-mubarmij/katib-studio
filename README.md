# Katib Studio

A local-first, **multi-format writing studio** for English and Arabic (real
bidirectional text, not bolt-on RTL), per the
[Charter](docs/studio/product/CHARTER.md): a general creative writing studio
whose distinctive bet is the bridge from writing to production — packaging and
deliverables derive from the writing itself, and each project ends at hand-off,
where the writing's job ends. One continuous ProseMirror-backed canvas; project
types are data, and the first shipped type takes a YouTube video from brief to
hand-off, with more formats to follow. Everything lives in the browser
(IndexedDB, installable PWA, explicit save, automatic `.ktb` safety copies) —
there is no server and no account.

## Run it

```
pnpm install
pnpm --filter @katib/studio dev        # http://localhost:5175
pnpm --filter @katib/studio build      # static bundle in apps/studio/dist/
pnpm --filter @katib/studio preview    # serve the built bundle locally
```

The workspace uses pnpm; do not run a root `npm install` (the legacy `app/`
tree has its own npm setup).

## The gate

Every change lands only when all of this is green:

```
pnpm -r typecheck
pnpm --filter @katib/core test
pnpm --filter @katib/studio test
pnpm --filter @katib/studio lint
pnpm --filter @katib/studio build
pnpm run studio:feature-register
pnpm run studio:adr-numbers
pnpm run studio:a11y
git diff --check
```

## Repository layout

| Path | What it is |
|---|---|
| `apps/studio/` | The studio app (Vite + React + ProseMirror, PWA) |
| `packages/core/` | Domain model and derivations, UI-free |
| `packages/packs/` | Format/pack data — product configuration is data, not code |
| `packages/ui/` | Tokens and shared UI primitives |
| `docs/studio/` | The records: decisions (ADRs), current state, roadmap, research |
| `app/`, `api/`, `spec/`, `fixtures/`, `contracts/`, `stories/` | The earlier, separate Deewan Web product — not part of the studio, and excluded from the studio's own public repository (present only in the original working tree) |

## Records

The written record is the authority on what this is and why. Start at
[`docs/studio/HANDOFF.md`](docs/studio/HANDOFF.md) (orientation and
constraints), then [`docs/studio/NOW.md`](docs/studio/NOW.md) (current verified
state). Decisions are append-only ADRs in
[`docs/studio/decisions/`](docs/studio/decisions/); sequence lives in
[`docs/studio/roadmap.md`](docs/studio/roadmap.md); the verified-conventions
research corpus is [`docs/studio/research/`](docs/studio/research/INDEX.md).
The full documentation map is [`docs/README.md`](docs/README.md).

## Contributing

Not currently accepted — this repository is visible for evaluation, not open
for contribution.

## License

All rights reserved — see [`LICENSE`](LICENSE). The self-hosted fonts are the
exception: each family ships under the SIL Open Font License with its license
text in
[`apps/studio/public/fonts/LICENSES/`](apps/studio/public/fonts/LICENSES/).
