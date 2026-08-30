#!/usr/bin/env node
/**
 * All CSS lives in .css files.
 *
 * This is not a style preference — it is what keeps the two CSS guards honest. Both
 * stylelint's property-layout-mappings and tools/lint-logical-css.mjs read .css
 * files, so a component-scoped <style> block or an inline style attribute would
 * carry physical-direction CSS straight past both of them and break RTL silently.
 * Rather than trust everyone to remember, the rule is checked.
 *
 * Zero dependencies on purpose.
 */
import { readdirSync, readFileSync, existsSync, statSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, resolve, join, relative } from 'node:path'

const HERE = dirname(fileURLToPath(import.meta.url))
const ROOT = resolve(HERE, '..')
const SRC = resolve(ROOT, 'src')

function walk(dir, acc = []) {
  if (!existsSync(dir)) return acc
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry)
    if (statSync(full).isDirectory()) walk(full, acc)
    else if (entry.endsWith('.astro')) acc.push(full)
  }
  return acc
}

const problems = []
for (const file of walk(SRC)) {
  const rel = relative(ROOT, file)
  const source = readFileSync(file, 'utf8')
  const lines = source.split('\n')
  lines.forEach((line, i) => {
    if (/<style[\s>]/.test(line)) {
      problems.push(`${rel}:${i + 1}: <style> block. Put the CSS in src/styles/ so both CSS guards can read it.`)
    }
    /* `style=` carrying a declaration. A bare `style={...}` computed value is the
     * same hazard, so both forms are caught. */
    if (/\sstyle=["{]/.test(line)) {
      problems.push(`${rel}:${i + 1}: inline style attribute. Use a class; both CSS guards are blind to this.`)
    }
  })
}

if (problems.length > 0) {
  console.error(`CSS location guard FAILED — ${problems.length} problem(s):\n`)
  for (const p of problems) console.error(`  - ${p}`)
  process.exit(1)
}
console.log('CSS location guard: no <style> blocks or inline style attributes — every rule is lintable.')
