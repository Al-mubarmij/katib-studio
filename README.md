# Katib Studio

A local-first writing studio for pre-production video scripting, in English and
Arabic (real bidirectional text, not bolt-on RTL). One continuous
ProseMirror-backed canvas; formats, packaging and deliverables derive from the
script; work ends at hand-off to the shoot. Everything lives in the browser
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
| `app/`, `api/`, `spec/`, `fixtures/`, `contracts/`, `stories/` | The earlier, separate Deewan Web product — kept for history, not part of the studio; its own README is [`app/README.md`](app/README.md) |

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
