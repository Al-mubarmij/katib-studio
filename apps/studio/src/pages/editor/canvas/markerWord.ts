import type { Format } from '@katib/core'
import { roleLabel } from '../InspectorTab'

/**
 * The scene marker (HOOK, COLD OPEN) beside a heading. It earns its place only when
 * the writer's own title says something different — otherwise the line would read
 * "— HOOK Hook", twice over, down the whole page. The word is the role's name in the
 * project's language, its part in that language's own structure (ADR 0243 §2), and a
 * title still holding the role's name in ANY language the pack names it in is the same
 * thing said once, so a section seeded in one language shows no marker in another. A
 * role that structure names no part for has no word there, so it shows no marker.
 */
export function markerWord({ role, title }: { role?: string; title: string }, format: Format | null, language?: string | null): string {
  if (!role) return ''
  const label = roleLabel(role, format, language)
  const slot = format?.structureTemplate.find((candidate) => candidate.role === role)
  const own = title.trim().toLowerCase()
  const forms = [
    label,
    ...(slot ? [slot.label, ...Object.values(slot.labels ?? {})] : []),
    ...Object.values(format?.structureIn ?? {}).flatMap((parts) => parts.filter((part) => part.role === role).map((part) => part.title)),
  ].filter((form) => form.trim() !== '')
  return forms.some((form) => form.trim().toLowerCase() === own) ? '' : label
}
