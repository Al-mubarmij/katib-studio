/**
 * The manuscript schema (ADR 0014, stage 1) — moved to `@/shared/canvas/schema` by
 * T1-3b (ADR 0235) so the guest's own page (`features/cowriting/react/GuestPage.tsx`)
 * can build the exact same document shape without a `features/` file importing
 * `pages/` directly (FSD, ADR 0002 — `no-restricted-imports` in `eslint.config.js`
 * enforces this). Every export below is that file, verbatim; every existing import of
 * `./schema` in this folder is unchanged. See that file's own header for the schema
 * itself.
 */
export * from '@/shared/canvas/schema'
