/**
 * Katib core — the exports that turn a document into a string, as pure serializers.
 *
 * No I/O here: turning the string into a browser download (or a saved file) is wired in
 * the UI layer. These functions only turn a StudioDocument into a string, and a
 * filename/mime pair to go with it, deterministically, with no side effects.
 *
 * Each serializer is keyed by an `export.*` preset id; the registry of what each preset
 * is called, what file it makes and how it reaches the writer is `export.ts`, which the
 * File menu reads at the start. This module is a subpath of its own
 * (`@katib/core/textExports`) and NOT re-exported by the barrel, the way
 * `craftCatalogue` is: the studio fetches it the first time a writer exports a text
 * file, and the hand-off packet reads it from its own chunk (ADR 0129, addendum of
 * 2026-10-16).
 *
 * The prompter's blocks (`autocueBlocks`) stay in `export.ts`, at the start: they cut
 * each line with `splitSentences`, which the editor's checks read too, and moved here
 * they would take that module into a chunk of its own that every writer fetches.
 */
import {
  documentIsPredominantlyArabic,
  materialSourceTexts,
  type MaterialItem,
  type Section,
  type StudioDocument,
} from './document'
import { langAttr } from './deliveredWords'
import { handoffNoteOf } from './handoffNotes'
import { materialUsageForDocument } from './lineage'
import { autocueBlocks, blockDirection, bodyParagraphRuns, escapeHtml, inlineMarkStyle, runsToHtml, sectionHeldBeatCues, type AutocueBlock } from './export'
import { exportPresetFacts, type ExportedFile, type TextExportPresetId } from './exportPresets'
import { fileNamed } from './fileNames'
import { listSemicolon, nameOfLanguage } from './listWords'
import { paragraphDirectionsOf, paragraphSpanAt } from './paragraphDirection'
import { marksOf } from './textMarks'
import { soundCueLine } from './partNotes'
import { translationNoteFor, translationsOf, type Translation } from './translations'

/* ---- Manuscript serializers (materials excluded) ------------------------- */

/**
 * Plain-text rendering: the document title, then each section as its title
 * (if any) on its own line followed by its body, sections separated by a
 * blank line. A section with no title and no body is skipped entirely; a
 * section with only one of the two renders just that part.
 */
export function toPlainText(doc: StudioDocument): string {
  const blocks = [
    doc.title,
    ...doc.sections.map((section) => plainTextSectionBlock(doc, section)).filter(isNonEmpty),
  ]
  return `${blocks.join('\n\n')}\n`
}

function plainTextSectionBlock(doc: StudioDocument, section: Section): string | null {
  const title = section.title.trim()
  const body = section.body.trim()
  const cues = sectionHeldBeatCues(doc, section)
  const parts = [title, soundCueLine(section), body, ...cues].filter(Boolean)
  return parts.length > 0 ? parts.join('\n') : null
}

/**
 * Markdown rendering: `# Title`, then each section as `## Section title`
 * followed by its body, blank-line separated. Same empty-section skipping
 * rule as `toPlainText`. Nothing exotic is escaped — the body is passed
 * through as-is.
 *
 * BOTH LANGUAGES LEAVE THE STUDIO (ADR 0203). Where a section has been written in
 * another language, that language's own text follows it under a `###` heading naming the
 * language, with its transcreation note beneath. Until this, a translation reached an
 * outside reader ONLY as a caption file — a video artifact — so a campaign, whose whole
 * hand off is this one markdown file per document (`packs/publishRecipes.ts`,
 * `CAMPAIGN_PUBLISH_RECIPE`'s `copy` item), handed over the English alone and left the
 * Arabic inside the app. The Charter's seventh law says neither language is the original
 * and neither is the translation; a packet that carries only one of them says otherwise.
 *
 * A document with no translated text is byte-identical to before: the whole block is
 * gated on there being words, so this changes nothing for a script nobody has translated.
 *
 * `options.sectionNote` is the ONE thing this serializer prints that is not the
 * manuscript: the note the writer wrote for the next person, under the section it
 * belongs to (ADR 0195). It is passed in — never read off the document unasked — so
 * File ▸ Export ▸ Markdown and every video packet produce exactly the bytes they always
 * have, and only a hand-off whose recipe DECLARES the note carries it.
 *
 * `options.sectionTitle` is passed in for the same reason and reads the same way: a
 * hand-off in a language other than English hands in a resolver, and a heading whose
 * words are still the studio's own seeded label comes back in that language
 * (`publishChrome.ts`'s `deliverySectionTitle`, ADR 0219). Absent — File ▸ Export and
 * every English packet — is the section's own title, exactly as before. The resolver is
 * a function rather than a Format and a language because core's Formats know nothing
 * about who is reading them, which is the same seam `DeliverableExportLabels` uses.
 */
export function toMarkdown(
  doc: StudioDocument,
  options?: { sectionNote?: { label: string }; sectionTitle?: (section: Section) => string },
): string {
  const translations = translationsOf(doc)
  const blocks = [
    `# ${doc.title}`,
    ...doc.sections
      .map((section) => markdownSectionBlock(doc, section, translations, options?.sectionNote, options?.sectionTitle))
      .filter(isNonEmpty),
  ]
  return `${blocks.join('\n\n')}\n`
}

/**
 * One language's version of one section, as markdown. `###` and not `##`: the section's
 * own heading is `##`, and the studio's own markdown reader splits sections on exactly
 * two hashes (`backCatalogueImport.ts`), so a third keeps the pair inside its section
 * rather than turning a language into a section of its own.
 */
function markdownTranslationBlock(section: Section, translation: Translation, arabic: boolean): string | null {
  const text = (translation.sections[section.id] ?? '').trim()
  if (!text) return null
  const named = { name: translation.language.trim() || (arabic ? 'لغة أخرى' : 'Another language'), code: translation.code }
  const language = nameOfLanguage(named, arabic ? 'ar' : 'en')
  const note = translationNoteFor(translation, section.id).trim()
  // The note goes out with the words it is about — it exists so the person reading the
  // copy can read WHY this language's version says something different (ADR 0203).
  return [`### ${language}`, text, note ? `**${arabic ? 'ملاحظة على هذه اللغة' : 'Note on this language'}:** ${note}` : ''].filter(Boolean).join('\n\n')
}

function markdownSectionBlock(
  doc: StudioDocument,
  section: Section,
  translations: readonly Translation[],
  sectionNote?: { label: string },
  sectionTitle?: (section: Section) => string,
): string | null {
  const title = (sectionTitle ? sectionTitle(section) : section.title).trim()
  const body = section.body.trim()
  const cues = sectionHeldBeatCues(doc, section)
  const arabic = translations.length > 0 && documentIsPredominantlyArabic(doc)
  const pairs = translations
    .map((translation) => markdownTranslationBlock(section, translation, arabic))
    .filter(isNonEmpty)
  const note = handoffNoteOf(section).trim()
  // Named, on its own line, after the copy it belongs to — the deck's notes column read
  // down a page rather than across a table, which is the shape Markdown has. It stays
  // ABOVE the other languages: it annotates this section's own copy, and each language
  // carries its own note inside its block (ADR 0203).
  const noteBlock = sectionNote && note ? `${sectionNote.label}: ${note}` : ''
  const content = [soundCueLine(section), body, ...cues, noteBlock, ...pairs].filter(Boolean).join('\n\n')
  if (!title && !content) return null
  if (!title) return content
  if (!content) return `## ${title}`
  return `## ${title}\n\n${content}`
}

/* ---- Autocue / teleprompter, as a file (export.autocue) ----------------- */

/**
 * Teleprompter/autocue plain text. Per teleprompter script guidance the reader scans one
 * complete thought at a time, so each section's body is split into sentences, one per
 * line, under a short bracketed cue header (the section's title, falling back to its
 * role). Sections are separated by a blank line.
 *
 * Plain `text/plain` — a teleprompter reads unadorned text, so the writer's formatting
 * marks are dropped here, silently and on purpose (ADR 0035 §6).
 *
 * What is heard as a part starts stands under its header (ADR 0238), which the prompter on
 * screen leaves out. `options.sectionTitle` is `toMarkdown`'s, for a hand-off.
 */
export function toAutocue(doc: StudioDocument, options?: { sectionTitle?: (section: Section) => string }): string {
  const sections = new Map(doc.sections.map((section) => [section.id, section]))
  const blocks = autocueBlocks(doc)
    .map((block) => {
      const section = sections.get(block.sectionId)!
      return autocueBlockText({ ...block, header: options?.sectionTitle?.(section).trim() || block.header }, soundCueLine(section))
    })
    .filter(isNonEmpty)
  if (blocks.length === 0) return ''
  return `${blocks.join('\n\n')}\n`
}

function autocueBlockText(block: AutocueBlock, soundCue: string): string | null {
  const lines = [...(soundCue ? [soundCue] : []), ...block.lines.map((line) => line.text), ...block.cues]
  if (!block.header && lines.length === 0) return null
  return (block.header ? [`[${block.header}]`, ...lines] : lines).join('\n')
}

/* ---- Email HTML (export.email-html) -------------------------------------- */

// Inline styles only — email clients strip <style> blocks and external CSS, so
// every visual choice rides on a `style=""` attribute. Kept intentionally plain.
const EMAIL_BODY_STYLE = 'margin:0; padding:0; background-color:#ffffff;'
const EMAIL_CONTAINER_STYLE =
  "max-width:600px; margin:0 auto; padding:24px; font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif; color:#333333;"
const EMAIL_H1_STYLE = 'margin:0 0 16px; font-size:28px; line-height:1.25; font-weight:700; color:#111111;'
const EMAIL_H2_STYLE = 'margin:28px 0 12px; font-size:20px; line-height:1.3; font-weight:600; color:#111111;'
const EMAIL_P_STYLE = 'margin:0 0 16px; font-size:16px; line-height:1.6; color:#333333;'

/**
 * Email-friendly HTML (the Newsletter ship preset). A complete, self-contained
 * document whose every element carries INLINE styles (see the note above): the
 * document title as an `<h1>`, each section title as an `<h2>`, and each body
 * paragraph as a `<p>`. Text is HTML-escaped; blank lines split a body into
 * paragraphs and single line breaks become `<br>`. Materials are excluded.
 *
 * Direction rides the same way `manuscriptPrintHtml` states it (see that function's
 * own note): `<html>` carries the document's own `lang`/`dir`
 * (`documentIsPredominantlyArabic`), and every `<h1>`, `<h2>` and `<p>` carries its
 * own explicit `dir` (`blockDirection`, above) — so an Arabic newsletter opens
 * right-to-left in an inbox instead of defaulting to English/LTR, and a Latin quote
 * or brand name inside it stays LTR rather than flipping with the rest of the page.
 */
export function toEmailHtml(doc: StudioDocument): string {
  const documentRtl = documentIsPredominantlyArabic(doc)
  const language = documentRtl ? 'ar' : 'en'
  const parts: string[] = [
    `<h1 style="${EMAIL_H1_STYLE}" dir="${blockDirection(documentRtl, doc.title.trim())}"${langAttr(doc.title, language)}>${escapeHtml(doc.title)}</h1>`,
  ]
  for (const section of doc.sections) {
    const title = section.title.trim()
    const paragraphs = bodyParagraphRuns(section.body, marksOf(section))
    if (!title && paragraphs.length === 0) continue
    if (title) {
      parts.push(
        `<h2 style="${EMAIL_H2_STYLE}" dir="${blockDirection(documentRtl, title)}"${langAttr(title, language)}>${escapeHtml(title)}</h2>`,
      )
    }
    const directions = paragraphDirectionsOf(section)
    for (const p of paragraphs) {
      const set = paragraphSpanAt(directions, p.start)
      const dir = blockDirection(documentRtl, p.text, set?.dir)
      // Email clients strip <style> blocks, so a mark that needs a colour carries it
      // inline like every other visual choice in this file. Bold, italic and underline
      // need nothing: <strong>, <em> and <u> style themselves everywhere.
      parts.push(
        `<p style="${EMAIL_P_STYLE}" dir="${dir}"${langAttr(p.text, language, set?.lang)}>${runsToHtml(p.runs, inlineMarkStyle).replace(/\n/g, '<br>\n')}</p>`,
      )
    }
    for (const cue of sectionHeldBeatCues(doc, section)) {
      parts.push(
        `<p style="${EMAIL_P_STYLE}" dir="${blockDirection(documentRtl, cue)}"><strong>${escapeHtml(cue)}</strong></p>`,
      )
    }
  }
  const htmlDir = documentRtl ? 'rtl' : 'ltr'
  return [
    '<!DOCTYPE html>',
    `<html lang="${language}" dir="${htmlDir}">`,
    '<head>',
    '<meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1.0">',
    `<title>${escapeHtml(doc.title)}</title>`,
    '</head>',
    `<body style="${EMAIL_BODY_STYLE}">`,
    `<div style="${EMAIL_CONTAINER_STYLE}">`,
    parts.join('\n'),
    '</div>',
    '</body>',
    '</html>',
    '',
  ].join('\n')
}

/* ---- Script + sources (export.script-sources) ---------------------------- */

/**
 * The manuscript markdown PLUS a trailing `## Sources` list: the materials the writing
 * USES, each credited by its title and where it came from, and nothing of what it says
 * (ADR 0244 §7; `patterns/journeys/materials-at-the-hand-off.md`, Differences rows 2 and 3).
 *
 * The recipe's own note is the record ("Your notes on those sources are not in it.",
 * `publishRecipes.ts`), and it is what a bibliography is everywhere the hand-off journey
 * looked: Docs' "Insert bibliography" lists the sources, never their text, and Zotero's
 * updates "based on the citations in the document". So a material the writing does not
 * use is not listed, and a used one's body never is; the writer's own "Research" file
 * keeps the bodies. "Used" is the one derived fact the tree's note reads
 * (`materialUsageForDocument`, ADR 0026).
 *
 * Additive: the manuscript part is exactly `toMarkdown`, and when no material is used the
 * output equals `toMarkdown` (the plain `.md`/`.txt` exports leave materials out too).
 */
export function toScriptWithSources(doc: StudioDocument): string {
  const manuscript = toMarkdown(doc)
  const used = new Set(
    materialUsageForDocument(doc).materials.filter((entry) => entry.used).map((entry) => entry.materialId),
  )
  const sources = (doc.materials ?? [])
    .filter((material) => used.has(material.id))
    .map((material) => sourceLine(material, documentIsPredominantlyArabic(doc) ? 'ar' : 'en'))
    .filter(isNonEmpty)
  if (sources.length === 0) return manuscript
  return `${manuscript}\n${sourcesHeading(doc)}\n\n${sources.join('\n')}\n`
}

/** The heading over them, in the script's own language. */
export const sourcesHeading = (doc: StudioDocument): string => (documentIsPredominantlyArabic(doc) ? '## المصادر' : '## Sources')

/**
 * One material as a `## Sources` line: `- **Title** — source; source`. EVERY source it
 * records is listed, not just the first (ADR 0170): a bibliography is the one place the
 * whole list belongs, and a piece that rests on four archives should credit four. They
 * are joined with `; `, the separator a citation list already uses between locators.
 */
function sourceLine(material: MaterialItem, language: string): string | null {
  const title = material.title.trim()
  const sources = materialSourceTexts(material).map((text) => text.replace(/\s+/g, ' '))
  const parts: string[] = []
  if (title) parts.push(`**${title}**`)
  if (sources.length > 0) parts.push(sources.join(listSemicolon(language)))
  if (parts.length === 0) return null
  return `- ${parts.join(' — ')}`
}

function isNonEmpty(block: string | null): block is string {
  return block !== null
}

/* ---- The one entry point ------------------------------------------------- */

/**
 * Each text preset's serializer. Keyed by `TextExportPresetId`, so a text preset added to
 * the registry (`export.ts`) without one here fails to compile.
 */
const TEXT_SERIALIZERS: Record<TextExportPresetId, (doc: StudioDocument) => string> = {
  'export.plaintext': toPlainText,
  'export.markdown': toMarkdown,
  'export.autocue': toAutocue,
  'export.email-html': toEmailHtml,
  'export.script-sources': toScriptWithSources,
}

/**
 * Serialize `doc` with the given preset and package it with a ready-to-save
 * filename and mime type. Pure — no download is triggered here.
 *
 * Takes `TextExportPresetId`, not `ExportPresetId`: PDF and Word have no string form,
 * so a caller that hands one over fails to COMPILE instead of failing at a writer
 * (ADR 0143). The runtime guard below can therefore only fire on a cast.
 */
export function exportDocument(doc: StudioDocument, preset: TextExportPresetId): ExportedFile {
  const serialize = TEXT_SERIALIZERS[preset]
  if (!serialize) throw new Error(`${preset} does not produce text — check its route first.`)
  const { extension, mime } = exportPresetFacts(preset)
  return {
    filename: fileNamed(doc.title, `.${extension}`),
    mime,
    content: serialize(doc),
  }
}
