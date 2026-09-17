#!/usr/bin/env node
/**
 * Bundles the reader's-link comments layer (`src/client/comments.ts`) to
 * `public/assets/comments.js`, so it is served as a plain static asset (the
 * `ASSETS` binding in `wrangler.jsonc`) rather than shipped through the Worker's
 * own script bundle. `esbuild` is already a workspace dependency (declared here
 * as a devDependency of `@katib/share` itself, since a script that `wrangler
 * dev`/`deploy` runs from this directory needs it resolvable from here — see
 * `package.json`).
 *
 * Run directly (`pnpm --filter @katib/share run build:client`) or via
 * `wrangler.jsonc`'s own `build.command`, which runs it before every `wrangler
 * dev`/`deploy` so the served asset is never stale relative to the source.
 *
 * `public/assets/comments.js` is git-ignored (`apps/share/.gitignore`) — this
 * script is what regenerates it, every time, not a committed build artifact.
 */

import { build } from 'esbuild'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const here = dirname(fileURLToPath(import.meta.url))
const root = join(here, '..')

await build({
  entryPoints: [join(root, 'src/client/comments.ts')],
  outfile: join(root, 'public/assets/comments.js'),
  bundle: true,
  format: 'esm',
  target: 'es2022',
  minify: true,
  sourcemap: false,
  logLevel: 'info',
})
