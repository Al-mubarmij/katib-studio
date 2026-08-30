#!/usr/bin/env node
/**
 * The fluid display size is DERIVED from its two cited endpoints, and stays that way.
 *
 * Why this exists: the token shipped for a while as `clamp(28px, 1.25rem + 2.5vw, 40px)`.
 * The two endpoints were properly cited — the product's own 28px rung and Apple's
 * measured 40px hero — but the middle term was two numbers I made up, sitting between
 * them where the citation made the whole declaration look grounded. The owner caught it.
 *
 * A comment saying "this is derived" is worth nothing on its own; today proved that a
 * head comment can cite a real source and still describe the code wrongly. So the
 * arithmetic is re-run here against the shipped value on every gate run.
 *
 * Zero dependencies on purpose: a gate must never be the thing that breaks.
 */
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'

const HERE = dirname(fileURLToPath(import.meta.url))
const TOKENS = resolve(HERE, '../src/styles/tokens.css')

/* Every one of these four is cited in tokens.css beside the token itself. */
const MIN_PX = 28 // the product's --w-text-page (packages/ui/src/tokens/warraq.css)
const MAX_PX = 40 // Apple's measured Final Cut Pro hero (website-spec-system §4.1)
const MIN_VW = 375 // the phone width the nav label measurements were taken at
const MAX_VW = 1280 // the desktop width those measurements were taken at
const ROOT_PX = 16 // the browser default root size, which this site does not change

const css = readFileSync(TOKENS, 'utf8')
const match = css.match(
  /--site-text-display:\s*clamp\(\s*([\d.]+)px\s*,\s*([\d.]+)rem\s*\+\s*([\d.]+)vw\s*,\s*([\d.]+)px\s*\)/,
)
if (!match) {
  console.error('--site-text-display is not a clamp(<px>, <rem> + <vw>, <px>) — this gate cannot check it, which means it is not being checked.')
  process.exit(1)
}

const [, minPx, rem, vw, maxPx] = match.map(Number)

const slope = (MAX_PX - MIN_PX) / (MAX_VW - MIN_VW)
const expectedVw = slope * 100
const expectedRem = (MIN_PX - slope * MIN_VW) / ROOT_PX

/* The shipped rounding is what matters, so compare at the precision the CSS carries. */
const close = (a, b, tolerance) => Math.abs(a - b) <= tolerance

const problems = []
if (minPx !== MIN_PX) problems.push(`floor is ${minPx}px, expected the product's rung ${MIN_PX}px`)
if (maxPx !== MAX_PX) problems.push(`ceiling is ${maxPx}px, expected Apple's measured ${MAX_PX}px`)
if (!close(vw, expectedVw, 0.002)) problems.push(`slope is ${vw}vw, but interpolating the cited endpoints gives ${expectedVw.toFixed(3)}vw`)
if (!close(rem, expectedRem, 0.0002)) problems.push(`intercept is ${rem}rem, but interpolating the cited endpoints gives ${expectedRem.toFixed(4)}rem`)

/* A positive control: the derived curve must actually hit both endpoints. */
const at = (viewport) => rem * ROOT_PX + (vw / 100) * viewport
if (!close(at(MIN_VW), MIN_PX, 0.05)) problems.push(`at ${MIN_VW}px the curve gives ${at(MIN_VW).toFixed(2)}px, not ${MIN_PX}px`)
if (!close(at(MAX_VW), MAX_PX, 0.05)) problems.push(`at ${MAX_VW}px the curve gives ${at(MAX_VW).toFixed(2)}px, not ${MAX_PX}px`)

if (problems.length > 0) {
  console.error('Fluid type-scale check FAILED — the display size is not the interpolation of its cited endpoints:\n')
  for (const p of problems) console.error(`  - ${p}`)
  process.exit(1)
}

console.log(`Fluid display type: clamp(${minPx}px, ${rem}rem + ${vw}vw, ${maxPx}px) — derived, not chosen.`)
console.log(`  ${MIN_PX}px at ${MIN_VW}px viewport (product rung) → ${MAX_PX}px at ${MAX_VW}px viewport (Apple, measured).`)
console.log(`  Curve hits ${at(MIN_VW).toFixed(2)}px and ${at(MAX_VW).toFixed(2)}px at those widths.`)
