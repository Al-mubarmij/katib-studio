/**
 * ADR 0219 — every Arabic section-role label a delivery can print is transcribed, and
 * this guard proves the transcription exists on disk.
 *
 * `SectionSlot.labels` is the second value a delivery prints for a section whose title is
 * still the studio's own seeded English label (`publishChrome.ts`'s
 * `deliverySectionTitle`). It reaches a real client's copy deck, in a language the person
 * who typed it may not read, so the standing rule for a writer-facing surface applies with
 * more force than usual: if a string is not transcribed from a checked source, it does not
 * ship (ADR 0046 addendum, CLAUDE.md's research-first rule).
 *
 * So the test is the citation. Every Arabic label a Format's part declares must
 * appear, character for character, in a corpus entry that recorded where it came from.
 * A word somebody adds without going back to a source fails here; a word whose source was
 * found and written down passes. A role the pass found no attested Arabic for declares
 * nothing and is delivered under its English label, which is what ADR 0219 §4 lists — this
 * guard deliberately does NOT require every slot to carry an Arabic form, because
 * requiring one is exactly the pressure that would invent one.
 *
 * The stated limit is the same one every `Precedent:` line carries: this proves the claim
 * is written down and points at a real entry. Only a reader who speaks Arabic, holding the
 * source beside the label, proves it right — and ADR 0101's standing note says every
 * Arabic string in this studio still waits for that reading.
 */
import { readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { isPublishLanguageCatalogued, listFormats } from '@katib/packs'

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../../..')
const ENTRIES = ['arabic-section-role-words.md', 'arabic-campaign-document-parts.md'].map((name) =>
  join(REPO_ROOT, 'docs/studio/research', name),
)

interface DeclaredLabel {
  formatId: string
  role: string
  english: string
  code: string
  translated: string
}

function declaredLabels(): DeclaredLabel[] {
  const rows: DeclaredLabel[] = []
  for (const format of listFormats()) {
    for (const slot of format.structureTemplate) {
      for (const [code, translated] of Object.entries(slot.labels ?? {})) {
        rows.push({ formatId: format.id, role: slot.role, english: slot.label, code, translated })
      }
    }
  }
  return rows
}

describe('the Arabic section-role labels are transcribed, not composed (ADR 0219)', () => {
  it('declares at least one, so the guard is guarding something', () => {
    expect(declaredLabels().length).toBeGreaterThan(0)
  })

  it('every declared label appears verbatim in a corpus entry that sourced it', () => {
    const entries = ENTRIES.map((path) => readFileSync(path, 'utf8')).join('\n')
    for (const row of declaredLabels()) {
      expect(
        entries.includes(row.translated),
        `${row.formatId}'s "${row.english}" declares ${row.code} = "${row.translated}", which is in neither docs/studio/research/arabic-section-role-words.md nor arabic-campaign-document-parts.md. A label ships from a source or it does not ship (ADR 0219).`,
      ).toBe(true)
    }
  })

  it('declares only languages a packet can actually be delivered in', () => {
    // A label in a language `publishChromeFor` does not catalogue would sit in the data
    // unread, and `deliverySectionTitle` would never reach it — dead words in a delivery
    // file's own vocabulary (ADR 0101 §7 leaves the catalog's shape open, not its reach).
    for (const row of declaredLabels()) {
      expect(isPublishLanguageCatalogued(row.code), `${row.formatId}/${row.role} declares "${row.code}"`).toBe(true)
    }
  })

  it('never declares an empty or English-identical label', () => {
    for (const row of declaredLabels()) {
      expect(row.translated.trim().length, `${row.formatId}/${row.role}`).toBeGreaterThan(0)
      expect(row.translated.trim(), `${row.formatId}/${row.role}`).not.toBe(row.english)
    }
  })

  it('writes every Arabic label in Arabic script', () => {
    for (const row of declaredLabels().filter((candidate) => candidate.code === 'ar')) {
      expect(/\p{Script=Arabic}/u.test(row.translated), `${row.formatId}/${row.role} = "${row.translated}"`).toBe(true)
    }
  })
})
