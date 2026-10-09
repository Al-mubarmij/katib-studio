/**
 * Arabic text on an Open Graph card (ADR 0151, row web-4): what Satori cannot do, and the fix.
 *
 * WHAT SATORI DOES NOT DO. Satori's README says it shapes Arabic with HarfBuzz and that "Full
 * Unicode bidirectional layout is not yet supported". Tried on this site's own faces (Satori
 * 0.33.4, IBM Plex Sans Arabic, `direction: 'rtl'`), three faults show, none fixable by a style:
 *   1. the words of an Arabic line come out in left-to-right order, the sentence reversed;
 *   2. a Latin word, a number or a bracket inside an Arabic line is not placed by the Unicode
 *      bidirectional algorithm (a colon lands on the wrong side of its word, brackets are not
 *      mirrored);
 *   3. drawn as glyph paths (`embedFont: true`) the vowel and tanween marks sit below the letter:
 *      Satori adds HarfBuzz's upward offset to a y that points down (`y = baseline + dy`, still so
 *      in 0.44.0). Drawn as `<text>` and left to resvg, the marks are right but the words still
 *      come in Satori's order and measure by Satori's boxes, so they overlap.
 *
 * THE FIX, the standard one for an SVG-based renderer: run the Unicode bidirectional algorithm
 * (UAX #9) ourselves, then hand the renderer text that needs no reordering.
 *   · `bidi-js` (a complete UAX #9 implementation) gives each line its embedding levels, its
 *     visual order and its mirrored brackets;
 *   · the line is cut into RUNS, each one script, one direction, one face, drawn as its own
 *     `<text>` by resvg (rustybuzz shaping, the font's own mark positioning), placed from the
 *     measured widths, right edge first;
 *   · line breaks are found by measuring the same runs, the same engine that draws them;
 *   · Satori lays out the card with an EMPTY box where each Arabic block goes and reports it
 *     (`onNodeDetected`), and the runs are drawn into that box over Satori's SVG.
 * Satori still owns the layout, the mark, the rules and every Latin string; the Arabic lines are
 * resvg's. The English card never comes here.
 *
 * WHY EACH RUN IS ITS OWN `<text>` (tried, kept as the reason). resvg picks one face for a family
 * and does not fall through to another face of the same family; the site's Plex arrives as an
 * `arabic` and a `latin` subset under one name, so a mixed line drew boxes for one script or the
 * other (`sfnt-rename.mjs` gives each subset a name of its own). A `font-family` list does not
 * fall through glyph by glyph either, and a line of `<tspan>`s in two families drew nothing at all
 * when a Latin run sat between two Arabic ones. One script, one face per `<text>` always works.
 *
 * A golden picture of a sample Arabic card (`og-assets/ar-template.golden.png`) holds the
 * template; `check-assets.mjs` renders it again and compares, so a Satori, resvg or bidi-js
 * upgrade that changes Arabic fails the gate, not a card on the day the Arabic site ships.
 */
import bidiFactory from 'bidi-js'
import { Resvg } from '@resvg/resvg-js'

const bidi = bidiFactory()

/* The site's two Plex subsets under names of their own (`sfnt-rename.mjs`). */
export const ARABIC_FAMILY = 'KatibOgArabic'
export const LATIN_FAMILY = 'KatibOgLatin'

/* The characters the Arabic subset holds, from its own `unicode-range` in `fonts.css` (the
 * Arabic, Arabic Supplement, Extended-A, presentation-form blocks and the joiner marks). */
const ARABIC_SUBSET = /[؀-ۿݐ-ݿࡰ-ࣿ‌-‎‐‑ﭐ-﷿ﹰ-ﻼ]/
const SPACE = /\s/

export function escapeXml(text) {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

/* resvg-js loads fonts given as `fontBuffers` slowly (about three seconds per Resvg, measured) and
 * fonts given as `fontFiles` at once (about twenty milliseconds), so the faces are written to a
 * cache directory once and handed over as paths (`og-card.mjs` `loadCardAssets`). */
const fontOptions = (fontFiles) => ({ loadSystemFonts: false, fontFiles, defaultFontFamily: ARABIC_FAMILY })

/**
 * A measurer for runs in the site's faces: the width resvg gives the run it will draw. Spaces are
 * not drawn and have no ink, so a space's width is the difference of two measured strings.
 */
export function makeMeasure(fontFiles) {
  const cache = new Map()
  const run = (text, family, dir, fontSize, fontWeight) => {
    const key = `${family}/${dir}/${fontSize}/${fontWeight}/${text}`
    const hit = cache.get(key)
    if (hit !== undefined) return hit
    const svg =
      `<svg xmlns="http://www.w3.org/2000/svg" width="4000" height="400">` +
      `<text x="2000" y="200" font-size="${fontSize}" font-weight="${fontWeight}" font-family="${family}" direction="${dir}" text-anchor="middle">${escapeXml(text)}</text></svg>`
    const box = new Resvg(svg, { font: fontOptions(fontFiles) }).getBBox()
    const width = box ? box.width : 0
    cache.set(key, width)
    return width
  }
  const space = (fontSize, fontWeight) => run('a a', LATIN_FAMILY, 'ltr', fontSize, fontWeight) - run('aa', LATIN_FAMILY, 'ltr', fontSize, fontWeight)
  return { run, space }
}

/**
 * One line, laid out by UAX #9: the runs left to right as they are seen, each `{ text, dir,
 * family, width, space }` with `text` in reading order for its own direction (what a shaper
 * takes), brackets mirrored in right-to-left runs, and the line's width.
 */
export function layoutLine(line, { fontSize, fontWeight }, measure) {
  const levels = bidi.getEmbeddingLevels(line, 'rtl')
  const mirrored = bidi.getMirroredCharactersMap(line, levels)
  const order = Array.from({ length: line.length }, (_, i) => i)
  for (const [start, end] of bidi.getReorderSegments(line, levels)) {
    for (let a = start, b = end; a < b; a++, b--) [order[a], order[b]] = [order[b], order[a]]
  }

  // Characters in visual order, each with what decides its run.
  const seen = order.map((index) => {
    const odd = (levels.levels[index] & 1) === 1
    const char = odd ? (mirrored.get(index) ?? line[index]) : line[index]
    const space = SPACE.test(char)
    return { char, odd, space, family: ARABIC_SUBSET.test(char) ? ARABIC_FAMILY : LATIN_FAMILY }
  })

  const runs = []
  for (const item of seen) {
    const last = runs[runs.length - 1]
    if (last && last.odd === item.odd && last.space === item.space && (item.space || last.family === item.family)) {
      last.chars.push(item.char)
    } else {
      runs.push({ odd: item.odd, space: item.space, family: item.family, chars: [item.char] })
    }
  }

  let width = 0
  const laid = runs.map((r) => {
    // A right-to-left run was gathered in visual order; a shaper takes reading order.
    const text = (r.odd ? r.chars.slice().reverse() : r.chars).join('')
    const dir = r.odd ? 'rtl' : 'ltr'
    const w = r.space ? r.chars.length * measure.space(fontSize, fontWeight) : measure.run(text, r.family, dir, fontSize, fontWeight)
    width += w
    return { text, dir, family: r.family, width: w, space: r.space }
  })
  return { runs: laid, width }
}

/**
 * Break `text` into at most `maxLines` lines no wider than `maxWidth`, at spaces, greedily. If it
 * does not fit, the last line ends in an ellipsis. Returns `{ lines, truncated }`.
 */
export function wrapLines(text, { fontSize, fontWeight, maxWidth, maxLines }, measure) {
  const widthOf = (line) => layoutLine(line, { fontSize, fontWeight }, measure).width
  const words = text.trim().split(/\s+/).filter(Boolean)
  const lines = []
  let line = ''
  let i = 0
  for (; i < words.length; i++) {
    const candidate = line ? `${line} ${words[i]}` : words[i]
    if (line && widthOf(candidate) > maxWidth) {
      if (lines.length === maxLines - 1) break
      lines.push(line)
      line = words[i]
    } else {
      line = candidate
    }
  }
  if (i === words.length) {
    lines.push(line)
    return { lines, truncated: false }
  }
  // Out of lines with words left: fill the last line and close it with an ellipsis.
  let last = line
  for (const word of words.slice(i)) {
    if (widthOf(`${last} ${word}…`) > maxWidth) break
    last = `${last} ${word}`
  }
  while (last.includes(' ') && widthOf(`${last}…`) > maxWidth) last = last.slice(0, last.lastIndexOf(' '))
  lines.push(`${last}…`)
  return { lines, truncated: true }
}

/**
 * One drawn block: each line right-aligned to `box`'s right edge, each centred in its own
 * `lineHeight` band (`dominant-baseline="central"` puts the middle of the em box on the band's
 * middle). A run is anchored at its middle, so the drawing does not depend on how an engine reads
 * `start` for a right-to-left run.
 */
export function textLines(lines, box, { fontSize, fontWeight, lineHeight, fill }, measure) {
  const right = box.left + box.width
  const out = []
  lines.forEach((line, index) => {
    const { runs, width } = layoutLine(line, { fontSize, fontWeight }, measure)
    const y = box.top + index * lineHeight + lineHeight / 2
    let x = right - width
    for (const run of runs) {
      if (!run.space) {
        out.push(
          `<text x="${(x + run.width / 2).toFixed(2)}" y="${y}" font-size="${fontSize}" font-weight="${fontWeight}" fill="${fill}" ` +
            `font-family="${run.family}" direction="${run.dir}" text-anchor="middle" dominant-baseline="central">${escapeXml(run.text)}</text>`,
        )
      }
      x += run.width
    }
  })
  return out.join('')
}

/** Put drawn text into a Satori SVG, last, so it paints over the layout. */
export function injectIntoSvg(svg, fragment) {
  return svg.replace(/<\/svg>\s*$/, `${fragment}</svg>`)
}

/** Rasterise a Satori SVG that carries injected Arabic `<text>`: the faces go in as files, and
 *  nothing is read from the machine. */
export function rasterise(svg, fontFiles) {
  return new Resvg(svg, { font: fontOptions(fontFiles) }).render().asPng()
}
