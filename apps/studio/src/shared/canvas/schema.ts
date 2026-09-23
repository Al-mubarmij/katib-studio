/**
 * The manuscript schema (ADR 0014, stage 1) — moved into `@katib/core/canvasSchema` by S-3
 * (ADR 0236 §4), so the project server can build and step a shared project's documents
 * against the very schema the canvas uses. Every export below is that file, verbatim; every
 * existing import of `@/shared/canvas/schema` (and of `pages/editor/canvas/schema.ts`, which
 * re-exports this one) is unchanged. See that file's own header for the schema itself.
 */
export * from '@katib/core/canvasSchema'
