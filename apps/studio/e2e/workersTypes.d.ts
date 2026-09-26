/**
 * The one Workers global the share server's own files name that the e2e stand-in reaches
 * (`shareStandIn.ts`): D1's database. The share app's tsconfig loads `@cloudflare/workers-types`
 * as globals and drops the DOM lib, since the two collide; this project keeps the DOM lib, so it
 * takes the one type from the package's module form, where nothing is global.
 */
import type { D1Database as WorkersD1Database } from '../../share/node_modules/@cloudflare/workers-types/index'

declare global {
  type D1Database = WorkersD1Database
}
