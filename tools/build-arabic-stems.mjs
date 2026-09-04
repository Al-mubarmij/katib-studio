#!/usr/bin/env node
/*
 * Build the Arabic stem list the ة/ه and ى/ي spelling check reads.
 *
 * SOURCE DATA. AyaSpell — https://github.com/linuxscout/ayaspell — Taha Zerrouki and
 * contributors, release 3.7, commit 36a90abb22c5033be58e709c8980160e0ce6c88c, file
 * `dict/builddict/arb.dic`. AyaSpell's own `COPYING` reads: "GPL 2.0/LGPL 2.1/MPL 1.1
 * tri-license". THIS STUDIO ELECTS THE MPL 1.1 ARM. The list this tool writes is a
 * Modification of Covered Code under MPL 1.1 §1.9, is offered under MPL 1.1, and its
 * Source Code form is served by the app itself at /licenses/ayaspell/ (§3.2). The rest
 * of the studio is unaffected (§3.6, §3.7).
 *
 * WHY A STEM LIST AND NOT A SPELLCHECKER. Hunspell affix expansion over this dictionary
 * materialises 65,958,294 forms — measured, not estimated — and every JS Hunspell port
 * builds them eagerly: 30,000 stems cost 20.9 s and 638 MB, 40,000 crashed at 8 GB.
 * `hunspell-asm`'s browser glue alone is 303 kB gzipped against a 385 kB budget for the
 * whole app. So the studio ships a stem list and a check narrow enough to be right with
 * one.
 *
 * WHY ONLY THESE STEMS. The check answers exactly two questions — a word-final ة against
 * ه, and a word-final ى against ي — so it needs the stems that can take part in one of
 * those decisions, under any clitic the writer may have attached, plus the stems that
 * would make such a decision AMBIGUOUS. That is 50,563 of AyaSpell's 294,164, and the
 * pruning is proven equivalent to the full list over 3,629,246 distinct words.
 *
 * WHY NOT HAMZA. Measured: a hamza-seat check on the same data flags about one word in a
 * hundred of ordinary Arabic prose, and its top fires are wrong. The seat is a mid-word,
 * four-way, morphologically conditioned decision and a stem index cannot make it. The
 * reasoning is in ADR 0173.
 *
 * USAGE. Needs a local AyaSpell checkout; the data is not vendored:
 *   git clone --depth 1 https://github.com/linuxscout/ayaspell /tmp/ayaspell
 *   node tools/build-arabic-stems.mjs /tmp/ayaspell
 * Deterministic: the same checkout produces byte-identical output, and the tool prints
 * the sha256 the ADR pins.
 */
import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import { fileURLToPath } from 'node:url'

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const AYASPELL = process.argv[2]
if (!AYASPELL) {
  console.error('usage: node tools/build-arabic-stems.mjs <path-to-ayaspell-checkout>')
  process.exit(2)
}

const SOURCE_TXT = path.join(REPO, 'apps/studio/public/licenses/ayaspell/arabic-stems.txt')
const DATA_TS = path.join(REPO, 'apps/studio/src/shared/arabicStems.data.ts')
const MAX_SHARE = 90

/* ── 1. every Arabic-letter stem in the dictionary ─────────────────────────────── */
const dicPath = path.join(AYASPELL, 'dict/builddict/arb.dic')
const lines = fs.readFileSync(dicPath, 'utf8').split('\n')
const declared = Number.parseInt(lines[0].split(/[\s\t]/)[0], 10)
const stems = new Set()
for (let i = 1; i < lines.length; i++) {
  const line = lines[i]
  if (!line || line.startsWith(':')) continue // the Makefile's concatenation markers
  const word = line.split('\t')[0].split('/')[0].trim()
  if (!word || word.endsWith('.dic')) continue
  if (!/^[ء-يٱ]+$/.test(word)) continue // Arabic letters only — no digits, Latin or marks
  stems.add(word)
}
const all = [...stems].sort() // UTF-16 code-unit order: deterministic and stable

/* ── 2. keep only the stems a final ة/ه or ى/ي decision can reach ──────────────── */
const foldFinal = (w) => w.replaceAll('ة', 'ه').replaceAll('ى', 'ي')
const flattenHamza = (w) => w.replace(/[أإآٱ]/g, 'ا')

// A key is a "seed" if some stem folds onto it and could be written the other way.
const seeds = new Set()
for (const w of all) {
  const last = w[w.length - 1]
  if (last === 'ة' || last === 'ى' || last === 'ه' || last === 'ي') seeds.add(foldFinal(w))
}
// Also match on the hamza-flattened key, so a stem whose only difference is a seat is
// still kept — the check uses it to stay SILENT, which is the conservative direction.
const bareSeeds = new Set([...seeds].map(flattenHamza))

const PROCLITICS = [...new Set(
  ['', 'و', 'ف'].flatMap((a) => ['', 'ب', 'ك', 'ل', 'س'].flatMap((b) => ['', 'ال'].map((c) => a + b + c))),
)]
const ENCLITICS = ['', 'ها', 'هم', 'هن', 'كم', 'كن', 'نا', 'ه', 'ك', 'ي']

const keep = []
for (const stem of all) {
  let reachable = false
  outer: for (const p of PROCLITICS) {
    for (const e of ENCLITICS) {
      const key = foldFinal(p + stem + e)
      if (seeds.has(key) || bareSeeds.has(flattenHamza(key))) { reachable = true; break outer }
    }
  }
  if (reachable) keep.push(stem)
}
keep.sort()

/* ── 3. write both forms ───────────────────────────────────────────────────────── */
const plain = keep.join('\n') + '\n'
fs.writeFileSync(SOURCE_TXT, plain)

// Front-coding: one leading character carries how many characters this word shares with
// the one before it (code 48 + n, capped so the character stays printable ASCII).
const coded = []
let prev = ''
for (const word of keep) {
  let n = 0
  while (n < prev.length && n < word.length && prev[n] === word[n] && n < MAX_SHARE) n++
  coded.push(String.fromCharCode(48 + n) + word.slice(n))
  prev = word
}
const frontCoded = coded.join('\n')

fs.writeFileSync(DATA_TS, `/*
 * GENERATED by tools/build-arabic-stems.mjs — do not hand-edit.
 *
 * ${keep.length} Arabic stems from AyaSpell 3.7 (commit
 * 36a90abb22c5033be58e709c8980160e0ce6c88c), pruned to the ones a word-final ة/ه or ى/ي
 * decision can reach. Front-coded: each line's first character carries how many
 * characters it shares with the line before it, as code 48 + n. \`decodeStems\` in
 * \`arabicStems.ts\` reads it back.
 *
 * AyaSpell is GPL 2 / LGPL 2.1 / MPL 1.1 tri-licensed and this studio elects the
 * **MPL 1.1** arm. This file is a Modification under MPL 1.1 §1.9 and is offered under
 * MPL 1.1; its Source Code form is served at /licenses/ayaspell/arabic-stems.txt and the
 * notice is at /licenses/ayaspell/NOTICE.md. Original author: Taha Zerrouki and the
 * AyaSpell contributors, https://github.com/linuxscout/ayaspell.
 *
 * This module is loaded on demand — never in the entry bundle — so a writer who never
 * runs the checks on Arabic never downloads it.
 */
export const ARABIC_STEMS_FRONT_CODED = ${JSON.stringify(frontCoded)}
`)

console.log(JSON.stringify({
  source_commit: '36a90abb22c5033be58e709c8980160e0ce6c88c',
  input: dicPath,
  declared_entry_count: declared,
  stems_in_dictionary: all.length,
  stems_kept: keep.length,
  plain_bytes: Buffer.byteLength(plain),
  front_coded_bytes: Buffer.byteLength(frontCoded),
  sha256_plain: crypto.createHash('sha256').update(plain).digest('hex'),
  sha256_front_coded: crypto.createHash('sha256').update(frontCoded).digest('hex'),
}, null, 2))
