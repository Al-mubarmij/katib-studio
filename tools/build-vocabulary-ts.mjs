#!/usr/bin/env node
/**
 * Generate app/src/lib/vocabulary.gen.ts from contracts/vocabulary.json.
 *
 * Invariant 16 §4.4: "Severity/status vocabulary exactly as files 02/09/12/13 define —
 * one enum module per family, shared client/server from contracts/."
 * The TS side is generated, the Python side reads the same JSON. Neither can drift.
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'

const here = dirname(fileURLToPath(import.meta.url))
const src = JSON.parse(readFileSync(resolve(here, '../contracts/vocabulary.json'), 'utf8'))
const outPath = resolve(here, '../app/src/lib/vocabulary.gen.ts')

const pascal = (s) => s.charAt(0).toUpperCase() + s.slice(1)
/** camelCase family name -> SCREAMING_SNAKE const name. */
const screaming = (s) => s.replace(/([a-z0-9])([A-Z])/g, '$1_$2').toUpperCase()
const lit = (v) => JSON.stringify(v)

const out = []
out.push(`/**`)
out.push(` * Frozen vocabulary — GENERATED FILE. Do not edit by hand.`)
out.push(` * Source: contracts/vocabulary.json   Generator: tools/build-vocabulary-ts.mjs`)
out.push(` * Run \`npm run vocab\` after editing the contract.`)
out.push(` *`)
out.push(` * Invariant 16 §4.4 — one enum module per family, shared client/server.`)
out.push(` * Never rename a value here; extend the glossary in the contract instead (16 §7).`)
out.push(` */`)
out.push(``)
out.push(`export type Lang = 'ar' | 'en'`)
out.push(``)

const familyNames = Object.keys(src.families)

for (const [family, def] of Object.entries(src.families)) {
  const T = pascal(family)
  const ids = def.values.map((v) => v.id)

  out.push(`/** ${def.description ?? family} — spec ${def.specRef}. */`)
  out.push(`export type ${T} = ${ids.map(lit).join(' | ')}`)
  out.push(``)
  out.push(`export const ${screaming(family)}_VALUES = [`)
  out.push(`  ${ids.map(lit).join(', ')},`)
  out.push(`] as const satisfies readonly ${T}[]`)
  out.push(``)

  // The per-value record keeps every attribute the spec attaches (shape, token, glyph,
  // thresholds, rank…) so components read meaning from data, not from switch statements.
  out.push(`export const ${screaming(family)} = {`)
  for (const v of def.values) {
    const { id, ...rest } = v
    out.push(`  ${JSON.stringify(id)}: ${JSON.stringify(rest)},`)
  }
  out.push(`} as const satisfies Record<${T}, Record<string, unknown>>`)
  out.push(``)

  if (def.ordered) {
    const ranked = def.values.filter((v) => typeof v.rank === 'number')
    if (ranked.length) {
      out.push(`/** Canonical order. Ranked values sort by \`rank\`; unranked (overlay) values are excluded. */`)
      out.push(
        `export const ${screaming(family)}_ORDER = [`,
      )
      out.push(
        `  ${ranked
          .slice()
          .sort((a, b) => a.rank - b.rank)
          .map((v) => lit(v.id))
          .join(', ')},`,
      )
      out.push(`] as const`)
      out.push(``)
    }
  }

  out.push(`export function is${T}(v: unknown): v is ${T} {`)
  out.push(`  return typeof v === 'string' && v in ${screaming(family)}`)
  out.push(`}`)
  out.push(``)
}

// A single registry so generic code (chips, the Why panel, the story harness) can
// iterate every family without hardcoding the list.
out.push(`/** Every family, for generic renderers and the story matrix. */`)
out.push(`export const VOCABULARY_FAMILIES = [`)
out.push(`  ${familyNames.map(lit).join(',\n  ')},`)
out.push(`] as const`)
out.push(``)
out.push(`export type VocabularyFamily = (typeof VOCABULARY_FAMILIES)[number]`)
out.push(``)

// i18n key helper: components never inline a label, they resolve `vocab.<family>.<id>`.
out.push(`/**`)
out.push(` * The i18n key for a vocabulary value. Components MUST use this rather than`)
out.push(` * reading \`.en\`/\`.ar\` off the record directly — the locale bundle is the`)
out.push(` * single rendering path, and the lint enforces it (invariant 16 §4.5).`)
out.push(` */`)
out.push(`export function vocabKey(family: VocabularyFamily, id: string): string {`)
out.push('  return `vocab.${family}.${id}`')
out.push(`}`)
out.push(``)

// Confidence banding is a rule, not a lookup — it lives here so client and server
// agree on where 0.9 and 0.7 fall.
out.push(`/**`)
out.push(` * Band a raw model confidence. Spec 12 §9 / 13 §5: the UI renders the BAND,`)
out.push(` * never a naked percentage. The exact float belongs in the tooltip / Why panel.`)
out.push(` * A human-verified value is \`verified\` regardless of any score.`)
out.push(` */`)
out.push(`export function bandConfidence(value: number, humanVerified = false): ConfidenceBand {`)
out.push(`  if (humanVerified) return 'verified'`)
out.push(`  if (value >= 0.9) return 'high'`)
out.push(`  if (value >= 0.7) return 'medium'`)
out.push(`  return 'low'`)
out.push(`}`)
out.push(``)

out.push(`/** Severity comparison for sorting findings worst-first. */`)
out.push(`export function severityRank(s: Severity): number {`)
out.push(`  return SEVERITY[s].rank`)
out.push(`}`)
out.push(``)

out.push(`/** A comment whose status is not quotable must never have its body rendered (16 §4.9). */`)
out.push(`export function isQuotable(status: CommentStatus): boolean {`)
out.push(`  return COMMENT_STATUS[status].quotable`)
out.push(`}`)
out.push(``)

writeFileSync(outPath, out.join('\n'))
console.log(`✓ wrote ${outPath} (${familyNames.length} families, ${out.length} lines)`)
