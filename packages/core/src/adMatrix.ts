/** Authored ad assets; no platform API, generated copy or guessed width algorithm.
 * ADR 0200; source contracts live in the Format's declared AdProfile. */
import { blankSection, insertSectionAt, type Section, type StudioDocument } from './document'
import { countGraphemes } from './textRange'
import type { AdField, AdProfile, Format } from './types'

export function adAssets(doc: StudioDocument, role: string): Section[] {
  return doc.sections.filter((section) => section.role === role)
}

export function addAdAsset(doc: StudioDocument, field: AdField): StudioDocument {
  const rows = adAssets(doc, field.role)
  if (field.max !== undefined && rows.length >= field.max) return doc
  const last = rows.at(-1)
  const index = last ? doc.sections.findIndex((section) => section.id === last.id) + 1 : doc.sections.length
  return insertSectionAt(doc, { ...blankSection(field.label), role: field.role }, index)
}

export function setAdPin(doc: StudioDocument, profile: AdProfile, id: string, pin: number | null): StudioDocument {
  const section = doc.sections.find((row) => row.id === id)
  const field = profile.fields.find((row) => row.role === section?.role)
  if (!section || (pin !== null && !field?.pinPositions?.includes(pin))) return doc
  if ((section.adPin ?? null) === pin) return doc
  return { ...doc, sections: doc.sections.map((row) => {
    if (row.id !== id) return row
    const next = { ...row }
    if (pin === null) delete next.adPin
    else next.adPin = pin
    return next
  }) }
}

/** Find a DISTINCT asset for each position. A pinned position excludes unpinned
 * assets there; an unpinned asset cannot fill two positions. Never fake a preview
 * by repeating one sentence. Offset changes the candidate order, not the rules. */
export function adPreviewAssignment(assets: readonly Section[], positions: number, offset = 0): Section[] | null {
  const written = assets.filter((row) => row.body.trim())
  const pivot = written.length ? offset % written.length : 0
  const ordered = [...written.slice(pivot), ...written.slice(0, pivot)]
  const solve = (position: number, chosen: Section[]): Section[] | null => {
    if (position > positions) return chosen
    const pinned = ordered.filter((row) => row.adPin === position)
    const eligible = pinned.length ? pinned : ordered.filter((row) => row.adPin === undefined)
    for (const row of eligible) {
      if (chosen.some((item) => item.id === row.id)) continue
      const result = solve(position + 1, [...chosen, row])
      if (result) return result
    }
    return null
  }
  return solve(1, [])
}

export interface AdIssue { sectionId?: string; message: string }
export function adIssues(doc: StudioDocument, profile: AdProfile): AdIssue[] {
  const issues: AdIssue[] = []
  for (const field of profile.fields) {
    const rows = adAssets(doc, field.role)
    const written = rows.filter((row) => row.body.trim())
    if (field.min && written.length < field.min) issues.push({ message: `${field.label}: ${written.length} written; at least ${field.min} required.` })
    if (field.max !== undefined && rows.length > field.max) issues.push({ message: `${field.label}: ${rows.length} fields; maximum ${field.max}.` })
    for (const row of rows) {
      const text = row.body
      const dynamic = /\{[^}]*\}/u.test(text)
      if (field.textLimit !== undefined && !dynamic && countGraphemes(text) > field.textLimit) {
        issues.push({ sectionId: row.id, message: `${row.title}: local count exceeds ${field.textLimit} characters.` })
      }
      if (dynamic) issues.push({ sectionId: row.id, message: `${row.title}: check length after dynamic substitution in the platform.` })
      if (field.singleLine && /[\r\n]/u.test(text)) issues.push({ sectionId: row.id, message: `${row.title}: remove line breaks.` })
      if (field.kind === 'path' && /[/\\]/u.test(text)) issues.push({ sectionId: row.id, message: `${row.title}: use a path segment without slashes.` })
      if (field.kind === 'url' && text.trim()) {
        try {
          const url = new URL(text)
          if (!['https:', 'http:'].includes(url.protocol)) throw new Error('protocol')
        } catch { issues.push({ sectionId: row.id, message: `${row.title}: enter a complete HTTP or HTTPS URL.` }) }
      }
      if (row.adPin !== undefined && !field.pinPositions?.includes(row.adPin)) issues.push({ sectionId: row.id, message: `${row.title}: this field does not support that pin position.` })
    }
    if (profile.uniqueHeadlines && field.role === 'ad-headline') {
      const texts = written.map((row) => row.body.trim())
      if (new Set(texts).size < texts.length) issues.push({ message: 'Headlines must be unique.' })
    }
    if (field.pinPositions && written.length >= (field.min ?? 0) && !adPreviewAssignment(written, field.pinPositions.length)) {
      issues.push({ message: `${field.label}: pins do not leave distinct assets for every preview position.` })
    }
  }
  if (profile.pathTwoNeedsOne && adAssets(doc, 'ad-path-2').some((row) => row.body.trim()) && !adAssets(doc, 'ad-path-1').some((row) => row.body.trim())) {
    issues.push({ message: 'Display path 2 needs display path 1.' })
  }
  return issues
}

/** Explicit allowlist: working notes, comments, history and research never leak. */
export function adCopyJson(doc: StudioDocument, format: Format | null): string {
  if (!format?.adProfile) return ''
  return JSON.stringify({
    kind: 'katib-ad-draft', version: 1,
    note: 'Drafting handoff. Not a native platform upload file.',
    platform: format.adProfile.platform, format: format.label, title: doc.title,
    countingNote: format.adProfile.countingNote,
    assets: doc.sections.map((row) => ({ id: row.id, field: row.role ?? '', label: row.title, text: row.body, ...(row.adPin === undefined ? {} : { pin: row.adPin }) })),
  }, null, 2) + '\n'
}

export function adCopyMarkdown(doc: StudioDocument, format: Format | null): string {
  if (!format?.adProfile) return ''
  // Text is quoted as a fenced block, with a fence longer than any authored run.
  const literal = (text: string) => {
    const fence = '`'.repeat(Math.max(3, ...(text.match(/`+/gu) ?? []).map((run) => run.length + 1)))
    return `${fence}text\n${text}\n${fence}`
  }
  return [
    `# ${format.adProfile.platform} ad copy`, literal(doc.title),
    'Drafting handoff. Not a native platform upload file.', format.adProfile.countingNote,
    ...doc.sections.flatMap((row) => [
      `## ${(format.adProfile?.fields.find((field) => field.role === row.role)?.label ?? 'Additional copy')}${row.adPin === undefined ? '' : ` (pinned to ${row.adPin})`}`,
      literal(row.body),
    ]),
  ].join('\n\n') + '\n'
}
