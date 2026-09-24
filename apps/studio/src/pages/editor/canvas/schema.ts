/**
 * The manuscript schema (ADR 0014, stage 1) — moved to `@/shared/canvas/schema` by
 * T1-3b (ADR 0235) so code outside `pages/` can build the exact same document shape
 * without importing `pages/` directly (FSD, ADR 0002 — `no-restricted-imports` in
 * `eslint.config.js` enforces this), and on into `@katib/core/canvasSchema` by S-3. Every
 * export below is that file, verbatim; every existing import of `./schema` in this folder
 * is unchanged. See that file's own header for the schema itself.
 */
export * from '@/shared/canvas/schema'
