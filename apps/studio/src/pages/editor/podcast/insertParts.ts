/**
 * INSERT'S ROWS FOR THE PARTS OF AN EPISODE WITH SOMETHING OF THEIR OWN (ADR 0238 P-3a): a break,
 * whose length is the ads', and a sponsor's read, with what it must say. Each is added after the
 * part the writer is in, its title empty with the caret in it, as Add section adds one.
 */
import { roleWordIn } from '@katib/core'
import { shortenForLabel } from '@/shared/shortenForLabel'
import type { TypeParts } from '../typeParts'

/** What these rows read of the registry's context (`app/commands.ts`). */
interface Page {
  editor: { selectedSection?: { id: string } | null } | null
  addSection: (afterId?: string, role?: string) => void
}

export const insertParts: NonNullable<TypeParts['commands']> = (_acts, studio) =>
  ['break', 'sponsor'].map((role) => {
    const slotOf = (wanted: string | undefined) => studio().activeFormat?.structureTemplate.find((slot) => slot.role === wanted)
    /** The part it goes after, by its title or, untitled, its role's word; else the end. */
    const after = ({ editor }: Page) => {
      const { activeDocument, activeFormat, projectLanguage } = studio()
      const part = activeDocument?.sections.find(({ id }) => id === editor?.selectedSection?.id)
      const word = part && (part.title.trim() || (part.role && activeFormat && roleWordIn(activeFormat, part.role, projectLanguage.language)) || slotOf(part.role)?.label)
      return part && word ? { id: part.id, word } : null
    }
    return {
      id: `type.insert.${role}`,
      needs: 'edit',
      menu: ['Insert'],
      group: 'sections',
      visible: () => slotOf(role) !== undefined,
      enabled: () => true,
      whyDisabled: () => '',
      label: (page: Page) => {
        const place = after(page)
        return `Add ${slotOf(role)?.label.toLowerCase() ?? role} ${place ? `after "${shortenForLabel(place.word)}"` : 'at end'}`
      },
      run: (page: Page) => page.addSection(after(page)?.id, role),
    }
  })
