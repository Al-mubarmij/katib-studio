/**
 * A person's role on a shared project, read from the database (S-2, ADR 0236 §1 points 8
 * and 9). The four roles and what each may do are data in `@katib/core/sharedProject`
 * (S-3 moved them there, because the project server and the studio read the same table);
 * this file re-exports them, so every import of `./projectRoles` in this Worker is
 * unchanged, and keeps the one question that needs the database: `roleOn`, "what role does
 * this person have on this project". The project server asks it before it opens a socket
 * (`projectRoutes.ts`) and then checks every change against that role (`projectRoom.ts`).
 */

import { effectiveRole, type GeneralAccess, type ProjectRole } from '@katib/core/sharedProject'

export {
  effectiveRole,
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

/** The one read `roleOn` needs: the project's general access and this person's membership. */
export interface ProjectAccessRow {
  generalAccess: GeneralAccess
  memberRole: ProjectRole | null
}

export interface ProjectAccessReader {
  /** `null` when there is no such project. */
  accessFor(projectId: string, userId: string): Promise<ProjectAccessRow | null>
}

/** What role does this person have on this project? `null`: none, or no such project. */
export async function roleOn(reader: ProjectAccessReader, projectId: string, userId: string): Promise<ProjectRole | null> {
  const row = await reader.accessFor(projectId, userId)
  return row ? effectiveRole(row.memberRole, row.generalAccess) : null
}
