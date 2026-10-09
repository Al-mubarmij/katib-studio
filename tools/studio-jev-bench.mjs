#!/usr/bin/env node
/**
 * THE MEASUREMENT behind every number in `tools/studio-jev.questions.json` (ADR 0253).
 *
 * Each set has a labelled file in `tools/studio-jev-data/` (one JSON row a line: id, label,
 * source, text). This asks Jev every question of a set about every row and prints, per
 * question: the count right at the set's threshold, precision and recall with a 95% interval
 * on recall, the area under the curve, the share of rows inside the unsure band, the best
 * threshold on the dev half and what it gives on the test half, and the median time a call
 * took. Where a set names a rule in code (`RULES` in studio-jev.mjs), the rule is scored on the same rows.
 *
 * The dev and test halves are a stable split on the row's id, so a threshold is never judged
 * on the rows that chose it. Jev is not exactly repeatable: run it twice before trusting a
 * second decimal.
 *
 *   node tools/studio-jev-bench.mjs                 every set
 *   node tools/studio-jev-bench.mjs flake claims    these sets
 *   node tools/studio-jev-bench.mjs --write         also write tools/studio-jev-data/results.json
 *   node tools/studio-jev-bench.mjs --misses        list each row a question got wrong
 */
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { RULES, askEach, config, trimFor, unsureBand, verdict } from './studio-jev.mjs'

const DATA = join(dirname(fileURLToPath(import.meta.url)), 'studio-jev-data')

const rows = (file) =>
  readFileSync(join(DATA, file), 'utf8')
    .split('\n')
    .filter(Boolean)
    .map((l) => JSON.parse(l))

const half = (id) => (parseInt(createHash('sha1').update(String(id)).digest('hex').slice(0, 8), 16) % 2 === 0 ? 'dev' : 'test')
const asText = (t) => (typeof t === 'string' ? t : Object.entries(t).map(([k, v]) => `${k}: ${v}`).join('\n'))

/** Wilson's 95% interval for k of n. */
function interval(k, n) {
  if (n === 0) return [0, 1]
  const z = 1.96
  const p = k / n
  const mid = p + (z * z) / (2 * n)
  const spread = z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n))
  return [(mid - spread) / (1 + (z * z) / n), (mid + spread) / (1 + (z * z) / n)]
}

function score(pairs, at) {
  let tp = 0
  let fp = 0
  let fn = 0
  let tn = 0
  for (const { label, p } of pairs) {
    const yes = p >= at
    if (yes && label) tp++
    else if (yes) fp++
    else if (label) fn++
    else tn++
  }
  return { tp, fp, fn, tn, precision: tp + fp ? tp / (tp + fp) : null, recall: tp + fn ? tp / (tp + fn) : null }
}

function auc(pairs) {
  const pos = pairs.filter((r) => r.label)
  const neg = pairs.filter((r) => !r.label)
  if (!pos.length || !neg.length) return null
  let wins = 0
  for (const a of pos) for (const b of neg) wins += a.p > b.p ? 1 : a.p === b.p ? 0.5 : 0
  return wins / (pos.length * neg.length)
}

/** The threshold with the most rows right on these pairs; ties go to the one nearest 0.5. */
function best(pairs) {
  let pick = { at: 0.5, right: -1 }
  for (let at = 0.05; at < 0.96; at += 0.05) {
    const s = score(pairs, at)
    const right = s.tp + s.tn
    if (right > pick.right || (right === pick.right && Math.abs(at - 0.5) < Math.abs(pick.at - 0.5))) pick = { at: Math.round(at * 100) / 100, right }
  }
  return pick.at
}

const pct = (x) => (x === null ? 'n/a' : `${Math.round(x * 100)}%`)
const median = (xs) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)] ?? 0

async function measure(name, spec, flags) {
  const data = rows(spec.data)
  const texts = data.map((r) => (typeof r.text === 'string' ? trimFor(spec, r.text) : r.text))
  const answers = await askEach(texts, spec.questions)
  const unanswered = answers.filter((a) => !a.ok).length
  const band = unsureBand()
  const report = { set: name, rows: data.length, positive: data.filter((r) => r.label).length, unanswered, medianMs: median(answers.map((a) => a.ms)), questions: {} }
  process.stdout.write(`\n== ${name}: ${data.length} rows, ${report.positive} positive, ${unanswered} not answered, ${report.medianMs} ms a row (median)\n`)
  const keys = [...Object.keys(spec.questions), ...(Object.keys(spec.questions).length > 1 ? ['any'] : [])]
  for (const key of keys) {
    const at = key === 'any' ? 0.5 : (spec.questions[key].threshold ?? 0.5)
    const pairs = data
      .map((r, i) => {
        const p = key === 'any' ? Math.max(...Object.keys(spec.questions).map((k) => answers[i].p[k] ?? -1)) : (answers[i].p[key] ?? -1)
        return { id: r.id, label: Boolean(r.label), p, text: asText(r.text) }
      })
      .filter((r) => r.p >= 0)
    const s = score(pairs, at)
    const [lo, hi] = interval(s.tp, s.tp + s.fn)
    const dev = pairs.filter((r) => half(r.id) === 'dev')
    const test = pairs.filter((r) => half(r.id) === 'test')
    const tuned = best(dev)
    const onTest = score(test, tuned)
    const inBand = pairs.filter((r) => verdict(r.p, band) === 'unsure').length
    const outside = pairs.filter((r) => verdict(r.p, band) !== 'unsure')
    const sure = score(outside, 0.5)
    report.questions[key] = { threshold: at, ...s, recallInterval: [lo, hi], auc: auc(pairs), inBand, sureRight: sure.tp + sure.tn, sureCount: outside.length, tunedOnDev: tuned, testAtTuned: onTest }
    process.stdout.write(
      `  ${key.padEnd(12)} at ${at}: right ${s.tp + s.tn}/${pairs.length} · precision ${pct(s.precision)} · recall ${pct(s.recall)} (${pct(lo)} to ${pct(hi)}) · false alarms ${s.fp}/${s.fp + s.tn} · AUC ${report.questions[key].auc?.toFixed(3) ?? 'n/a'}\n` +
        `  ${''.padEnd(12)} in the band ${inBand}/${pairs.length}; outside it right ${sure.tp + sure.tn}/${outside.length} · best on the dev half ${tuned}, on the test half: precision ${pct(onTest.precision)} recall ${pct(onTest.recall)} (${test.length} rows)\n`,
    )
    if (flags.has('--sweep')) {
      for (const t of [0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9]) {
        const a = score(pairs, t)
        const b = score(test, t)
        process.stdout.write(`      at ${t}: all precision ${pct(a.precision)} recall ${pct(a.recall)} false alarms ${a.fp}/${a.fp + a.tn} · test half precision ${pct(b.precision)} recall ${pct(b.recall)}\n`)
      }
    }
    if (flags.has('--misses')) {
      for (const r of pairs) if (r.p >= at !== r.label) process.stdout.write(`      ${r.label ? 'MISSED' : 'FALSE ALARM'} ${r.p.toFixed(2)} ${r.id} ${r.text.replace(/\s+/g, ' ').slice(0, 150)}\n`)
    }
  }
  const rule = spec.rule && RULES[spec.rule]
  if (rule) {
    const hit = data.map((r) => Boolean(rule(asText(r.text))))
    const s = score(data.map((r, i) => ({ label: Boolean(r.label), p: hit[i] ? 1 : 0 })), 0.5)
    report.rule = s
    process.stdout.write(`  ${'rule in code'.padEnd(12)}        right ${s.tp + s.tn}/${data.length} · precision ${pct(s.precision)} · recall ${pct(s.recall)} · false alarms ${s.fp}/${s.fp + s.tn}\n`)
    // What a hook acts on: the rule, or any question at its own threshold.
    const both = data.map((r, i) => ({
      label: Boolean(r.label),
      p: hit[i] || Object.entries(spec.questions).some(([k, q]) => (answers[i].p[k] ?? -1) >= (q.threshold ?? 0.5)) ? 1 : 0,
    }))
    const u = score(both, 0.5)
    report.ruleOrJev = u
    process.stdout.write(`  ${'rule or Jev'.padEnd(12)}        right ${u.tp + u.tn}/${data.length} · precision ${pct(u.precision)} · recall ${pct(u.recall)} · false alarms ${u.fp}/${u.fp + u.tn}\n`)
  }
  return report
}

const flags = new Set(process.argv.slice(2).filter((a) => a.startsWith('--')))
const wanted = process.argv.slice(2).filter((a) => !a.startsWith('--'))
const sets = Object.entries(config().sets).filter(([name, spec]) => spec.data && spec.questions && (wanted.length === 0 || wanted.includes(name)))
const reports = []
for (const [name, spec] of sets) reports.push(await measure(name, spec, flags))
if (flags.has('--write')) {
  writeFileSync(join(DATA, 'results.json'), `${JSON.stringify({ model: config().client.model, band: unsureBand(), reports }, null, 2)}\n`)
}
