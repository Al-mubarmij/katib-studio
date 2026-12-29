/**
 * `@katib/core/sharedProject` — the engine of a shared project (S-3; ADR 0236 §4), pure
 * TypeScript with no DOM and no platform, used by both ends: the project server in
 * `apps/share` (the frames, the records' rule, the collections and the roles) and the studio
 * (the body it sends when a writer shares a project, S-5; the client, from S-6). A subpath
 * of its own, like `handoffPage`, so what imports it pulls in this folder and the canvas
 * schema, never the rest of core.
 */

export * from './roles'
export * from './collections'
export * from './records'
export * from './orderKey'
export * from './frames'
export * from './pieces'
export * from './client'
export * from './seed'
export * from './read'
export * from './heldLinks'
export * from './history'
export * from './limits'
export * from './visitors'
// The wall of a project somebody is invited to some pages of is an entry of its own (`…/reach`): the
// server's, and the Share window's for what a choice is.
// The suggestions' helpers are their own entry (`@katib/core/sharedProject/suggestions`), so a
// bundle that loads this one does not carry them (the studio's `suggestedEdits.ts`, S-17).
// So is what a return from offline would take out (`…/wordsLost`, C9-1): only the server asks it.
