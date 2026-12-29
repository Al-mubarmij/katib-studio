/**
 * WHAT EVERY FOLDER HAS (ADR 0259 point 9), whatever the project's type: its pages as one page to read, and
 * with them what changed since the last one. A type that says where it stands names `PAGES_ITEM` in its own
 * recipe; any other has it first (`withPages`), so a new type has it without naming it.
 *
 * Fetched with Hand off, never at the start (ADR 0129).
 */
import type { PublishItem, PublishRecipe } from '@katib/core'

export const PAGES_FILE = 'publish.pages'
export const PAGES_ITEM: PublishItem = {
  id: 'pages',
  label: 'Pages',
  note: 'Every page in the project’s order, two languages beside each other, with the notes to each part.',
  folder: '',
  nature: 'out',
  scope: 'job',
  files: [{ artifactId: PAGES_FILE, filename: 'pages.html', made: true }],
}
export const PAGES_ITEM_ARABIC = { label: 'الصفحات', note: 'كل صفحة بترتيب المشروع، واللغتان جنبًا إلى جنب، ومعها ملاحظة كل جزء.' }

export function withPages(recipe: PublishRecipe, arabic: boolean): PublishRecipe {
  if (recipe.items.some(({ id }) => id === PAGES_ITEM.id)) return recipe
  return {
    ...recipe,
    folders: [{ name: '', label: '' }, ...recipe.folders],
    items: [{ ...PAGES_ITEM, ...(arabic && PAGES_ITEM_ARABIC) }, ...recipe.items],
    // Whoever is sent the script is sent it to read too.
    ...(recipe.turnoverPresets && { turnoverPresets: recipe.turnoverPresets.map((preset) => (preset.itemIds.includes('script') ? { ...preset, itemIds: [PAGES_ITEM.id, ...preset.itemIds] } : preset)) }),
  }
}
