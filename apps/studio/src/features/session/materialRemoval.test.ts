import { describe, expect, it, vi, type Mock } from 'vitest'
import { addMaterial, createDocument, type StudioDocument } from '@katib/core'
import { formatFor } from '@katib/packs'
import type { Cut } from '@/shared/persistence/cutsStore'
import { removeMaterial, type MaterialRemovalSeam } from './materialRemoval'

/**
 * Removing a material says whether it went (ADR 0247 P2G): a phone's list shows "Removed
 * "[name]"." with Undo only then, since an Undo after a refusal would take back the writer's
 * last change instead.
 */
const NOW = '2026-09-28T09:00:00.000Z'

function documentWithAMaterial(): StudioDocument {
  const doc = createDocument(formatFor('format.long-video'), { id: 'doc', title: 'The word for coffee', now: NOW })
  return addMaterial(doc, { id: 'm1', title: 'A note', sources: [], body: 'Coffee came by way of Dutch.' })
}

function seamOf(doc: StudioDocument | null, cuts: readonly Cut[] = [], cutsWritten = true): MaterialRemovalSeam & { apply: Mock<MaterialRemovalSeam['apply']>; say: Mock<MaterialRemovalSeam['say']> } {
  return {
    current: () => doc,
    cuts: () => cuts,
    apply: vi.fn<MaterialRemovalSeam['apply']>(),
    commitWithCuts: () => cutsWritten,
    say: vi.fn<MaterialRemovalSeam['say']>(),
  }
}

describe('removing a material says whether it went (ADR 0247 P2G)', () => {
  it('went: the document without it is committed, and the answer is yes', () => {
    const seam = seamOf(documentWithAMaterial())
    expect(removeMaterial(seam, 'm1')).toBe(true)
    expect(seam.apply).toHaveBeenCalledOnce()
    expect((seam.apply.mock.calls[0]?.[0] as StudioDocument).materials).toEqual([])
  })

  it('nothing to remove, or no document open: nothing is committed, and the answer is no', () => {
    const seam = seamOf(documentWithAMaterial())
    expect(removeMaterial(seam, 'not-there')).toBe(false)
    expect(removeMaterial(seamOf(null), 'm1')).toBe(false)
    expect(seam.apply).not.toHaveBeenCalled()
  })

  it('held by a Cut whose links could not be kept: refused with its sentence, and the answer is no', () => {
    const doc = documentWithAMaterial()
    const cut = { id: 'c1', docId: 'doc', title: 'Cut', preview: '', cutAt: NOW, links: [{ materialId: 'm1' }] } as unknown as Cut
    const seam = seamOf(doc, [cut], false)
    expect(removeMaterial(seam, 'm1')).toBe(false)
    expect(seam.say).toHaveBeenCalledOnce()
    expect(removeMaterial(seamOf(doc, [cut], true), 'm1')).toBe(true)
  })
})
