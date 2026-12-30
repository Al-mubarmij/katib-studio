/**
 * The fullest count there can be goes in one row (ADR 0261 point 3): what a version put back sends, which
 * is every example of it as a change, and what one version of it is. The count keeps itself to a weight
 * (`COUNT_BYTES`), and that weight is this server's.
 */
import { describe, expect, it } from 'vitest'
import { projectRecords } from '@katib/core/sharedProject'
import { addToPile, countedOf, PILES_LIMIT, PILE_LIMIT } from '@katib/core/count'
import type { Project, StudioDocument } from '@katib/core'
import { fitsInARow, storedBytes } from './projectRoomStore'

const page = { id: crypto.randomUUID(), projectId: 'p', title: 'كم؟', formatId: 'format.count', status: 'draft', notes: '', createdAt: '', updatedAt: '', sections: [] } as unknown as StudioDocument
const full = (address: number) => {
  let doc = page
  let last: string | undefined
  for (let n = 0; n < PILES_LIMIT; n += 1) {
    const id = crypto.randomUUID()
    const lines = Array.from({ length: PILE_LIMIT }, (_, at) => ({ text: `شقة غرفتين وصالة في الدور الثالث قريبة من المترو (${at})`, from: 'سوق الشقق', address: `https://news.example/${'A'.repeat(address)}` }))
    doc = addToPile(doc, { id, name: 'شقق للإيجار', follows: last }, lines, () => crypto.randomUUID())
    last = id
  }
  // As heavy as it can come to be: every one answered, and joined to another.
  return { ...doc, counted: countedOf(doc).map((one) => ({ ...one, answer: 'yes' as const, sameAs: doc.counted![0]!.id })) }
}
const opsOf = (doc: StudioDocument) => {
  const records = projectRecords({ project: { id: 'p', title: '', documentIds: [doc.id], sharedMaterials: [] } as unknown as Project, documents: [doc], takes: {}, cuts: {}, savedLines: [] } as never)
  return Object.entries(records).flatMap(([collection, held]) => Object.entries(held as Record<string, unknown>).map(([id, properties]) => ({ op: 'create', collection, id, properties })))
}

describe('a full count and the server’s row', () => {
  for (const address of [0, 90, 767, 1839])
    it(`fits, with addresses of ${address}`, () => {
      const doc = full(address)
      const sent = JSON.stringify(opsOf(doc))
      expect(fitsInARow(sent), `${countedOf(doc).length} examples are ${storedBytes(sent)} bytes`).toBe(true)
      // It is the weight that stopped it, and not long before the row would have.
      if (address > 500) expect(storedBytes(sent)).toBeGreaterThan(1_600_000)
    })
})
