/**
 * A person's role on a shared project, read from the database (S-2, ADR 0236 §1 points 8
 * and 9). The four roles and what each may do are data in `@katib/core/sharedProject`
 * (S-3 moved them there, because the project server and the studio read the same table);
 * this file re-exports them, so every import of `./projectRoles` in this Worker is
 * unchanged, and keeps the one question that needs the database: `accessOn`, "what does this
 * person have on this project". The project server asks it before it opens a socket
 * (`projectRoutes.ts`) and then checks every change against that access (`projectRoom.ts`).
 */

import { accessNow, readPlace, type Access, type AccessRow } from '@katib/core/sharedProject/reach'

export {
  GENERAL_ACCESS_VALUES,
  GRANTABLE_ROLES,
  isGeneralAccess,
  isGrantableRole,
  isProjectRole,
  may,
  mayManageMember,
  PROJECT_ABILITIES,
  PROJECT_ROLES,
  ROLE_ABILITIES,
  type GeneralAccess,
  type GrantableRole,
  type ProjectAbility,
  type ProjectRole,
} from '@katib/core/sharedProject'

export interface ProjectAccessReader {
  /** `null` when there is no such project. */
  accessFor(projectId: string, userId: string): Promise<AccessRow | null>
}

/**
 * What this person has on this project now, by the server's clock: their role, their pages and their
 * last day (ADR 0259 point 10). `null`: nothing, no such project, or their day has passed. The one
 * question every route asks before it answers.
 */
export async function accessOn(reader: ProjectAccessReader, projectId: string, userId: string, now: number): Promise<Access | null> {
  const row = await reader.accessFor(projectId, userId)
  return row && accessNow(row, now)
}

/** What the Worker tells a project's object of whoever asks: their role, their pages and their last
 *  day. Every request it passes on carries it, and the object answers none without. */
export const ACCESS_HEADER = 'X-Katib-Access'
export const accessHeader = ({ role, only, until }: Access): Record<string, string> => ({ [ACCESS_HEADER]: encodeURIComponent(JSON.stringify({ role, only, until })) })

/** The number of a list of the project's people, beside the list (`updateAccess`): a header, which an
 *  object of before the numbers does not mind. */
const ACCESS_NUMBER_HEADER = 'X-Katib-Access-Number'
export const accessNumberHeader = (number: number): Record<string, string> => ({ [ACCESS_NUMBER_HEADER]: String(number) })

/** `null`: it has none; `undefined`: what is there is no number. */
export function accessNumberFrom(headers: Headers): number | null | undefined {
  const text = headers.get(ACCESS_NUMBER_HEADER)
  return text === null ? null : /^\d{1,15}$/.test(text) ? Number(text) : undefined
}

export function accessFrom(headers: Headers): Access | null {
  try {
    return readPlace(JSON.parse(decodeURIComponent(headers.get(ACCESS_HEADER) ?? '')))
  } catch {
    return null
  }
}
