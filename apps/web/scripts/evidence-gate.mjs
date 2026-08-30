#!/usr/bin/env node
/**
 * Every surface must QUOTE its precedent, and the quote must really be there.
 *
 * WHY THIS EXISTS. Over one session this package shipped eight surfaces whose head
 * comments cited a real document and then described it wrongly. A visible "Menu"
 * button citing a spec that records hamburger icons. An appearance control claiming
 * "every comparable marketing site measured carries one" when no site was ever
 * measured for one. A footer language link quoting Obsidian's always-visible HEADER
 * control. A nav breakpoint citing the very ADR that the spec warns against borrowing.
 * A logo pairing justified by "Linear ships mark-plus-wordmark", a phrase that appears
 * nowhere in the measurements.
 *
 * Every one of them passed `precedents-gate.mjs`, because all that gate can prove is
 * that a cited FILE EXISTS. The failure was never a missing citation. It was a
 * citation attached to a claim nobody had read back.
 *
 * The common mechanism, stated plainly: a justification written in the same motion as
 * the code is GENERATED, not RETRIEVED, and it reads exactly like a retrieved one.
 * Asking an author to be more careful does not fix that — it had already failed eight
 * times. So the requirement changes shape: a surface may no longer DESCRIBE its
 * source, it must QUOTE it, and this gate checks the quoted words actually appear in
 * the file being cited. You cannot quote a sentence that was never written.
 *
 * THE CONVENTION. Every .astro surface's head comment carries at least one line:
 *
 *     Evidence: "<verbatim text from the cited document>" — <path/to/document.md>
 *
 * The quote may wrap across comment lines; leading ` * ` is stripped before matching.
 * Matching normalises whitespace, curly quotes and dashes, so ordinary reflowing does
 * not cause a false failure — but it is otherwise literal. A paraphrase fails.
 *
 * WHAT THIS STILL CANNOT DO, stated honestly rather than left to be discovered: it
 * proves the sentence exists, not that the sentence supports the code. The footer
 * language switcher would have passed it — its Obsidian quote was accurate, and only
 * the inference from it was wrong. So this gate raises the floor from "a file exists"
 * to "the words exist"; the reviewer still has to read the quote against the code.
 * That reading is a person's job and always was.
 *
 * Zero dependencies on purpose: a gate must never be the thing that breaks.
 */
import { readdirSync, readFileSync, existsSync, statSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, resolve, join, relative } from 'node:path'

const HERE = dirname(fileURLToPath(import.meta.url))
const ROOT = resolve(HERE, '..')
const SRC = resolve(ROOT, 'src')
const REPO = resolve(ROOT, '../..')

const SURFACE_DIRS = ['pages', 'layouts', 'components']

/**
 * Surfaces that carry no external precedent by their nature, each with the reason it
 * is exempt. An entry here is a claim in itself, so keep it short and true; a surface
 * added without a reason is not exempt, it is undocumented.
 */
const EXEMPT = new Map([
  // Nothing is exempt today. When something genuinely is, the reason goes here and it
  // gets read at review like any other claim.
])

function astroFiles(dir, acc = []) {
  if (!existsSync(dir)) return acc
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry)
    if (statSync(full).isDirectory()) astroFiles(full, acc)
    else if (entry.endsWith('.astro')) acc.push(full)
  }
  return acc
}

/** Fold away the things that legitimately differ between a quote and its source. */
function normalise(text) {
  return text
    .replace(/[‘’‛]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[–—−]/g, '-')
    .replace(/…/g, '...')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase()
}

/** The frontmatter block comment, with comment furniture removed. */
function headComment(source) {
  const match = source.match(/\/\*\*([\s\S]*?)\*\//)
  if (!match) return ''
  return match[1]
    .split('\n')
    .map((line) => line.replace(/^\s*\*ted?\s?/, '').replace(/^\s*\*\s?/, ''))
    .join('\n')
}

const files = SURFACE_DIRS.flatMap((d) => astroFiles(resolve(SRC, d)))
if (files.length === 0) {
  console.error('No .astro surfaces found — this gate would pass without checking anything.')
  process.exit(1)
}

const problems = []
let quotesChecked = 0

for (const file of files) {
  const rel = relative(ROOT, file)
  if (EXEMPT.has(rel)) continue

  const head = headComment(readFileSync(file, 'utf8'))
  const flat = head.replace(/\s+/g, ' ')

  /* Evidence: "quoted text" — path/to/doc.md */
  const rows = [...flat.matchAll(/Evidence:\s*["“]([^"”]{20,})["”]\s*[-–—]+\s*([\w./-]+\.md)/g)]

  if (rows.length === 0) {
    problems.push(
      `${rel}: no Evidence line. Add at least one:\n` +
        `        Evidence: "<verbatim sentence from the source>" — <path/to/source.md>\n` +
        `      Describing a source is what let eight invented surfaces ship. Quote it instead.`,
    )
    continue
  }

  for (const [, quote, docPath] of rows) {
    const candidates = [
      resolve(REPO, docPath),
      resolve(REPO, 'docs/studio/reference', docPath),
      resolve(REPO, 'docs/studio/research', docPath),
      resolve(REPO, 'docs/studio', docPath),
    ]
    const found = candidates.find((c) => existsSync(c))
    if (!found) {
      problems.push(`${rel}: Evidence cites "${docPath}", which is not on disk.`)
      continue
    }
    quotesChecked += 1
    if (!normalise(readFileSync(found, 'utf8')).includes(normalise(quote))) {
      problems.push(
        `${rel}: this quoted sentence is NOT in ${relative(REPO, found)}:\n` +
          `        "${quote.slice(0, 120)}${quote.length > 120 ? '…' : ''}"\n` +
          `      Either it was paraphrased, or it was never in the source at all.`,
      )
    }
  }
}

if (problems.length > 0) {
  console.error(`Evidence gate FAILED — ${problems.length} problem(s):\n`)
  for (const p of problems) console.error(`  - ${p}`)
  process.exit(1)
}

console.log(`Evidence gate: ${files.length} surfaces, ${quotesChecked} quoted sentences, every one found verbatim in the document it cites.`)
console.log('  (It proves the words exist. Whether they SUPPORT the code is still a person\'s read.)')
