/**
 * `@katib/core/sharedProject` — the engine of a shared project (S-3; ADR 0236 §4), pure
 * TypeScript with no DOM and no platform, used by both ends: the project server in
 * `apps/share` (the frames, the records' rule, the collections and the roles) and the studio
 * (the client, from S-6). A subpath of its own, like `liveSession`, so what imports it pulls
 * in this folder and the canvas schema, never the rest of core.
 */

export * from './roles'
export * from './collections'
export * from './records'
export * from './orderKey'
export * from './frames'
export * from './pieces'
export * from './client'
