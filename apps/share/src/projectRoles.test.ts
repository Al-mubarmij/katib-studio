import { describe, expect, it } from 'vitest'
import {
  GENERAL_ACCESS_VALUES,
  isGeneralAccess,
  isGrantableRole,
  isProjectRole,
  may,
  mayManageMember,
  PROJECT_ABILITIES,
  PROJECT_ROLES,
  accessOn,
  type ProjectAbility,
  type ProjectRole,
} from './projectRoles'
import { accessNow } from '@katib/core/sharedProject/reach'
import { D1ProjectStore } from './projectsStore'
import { insertMember, insertProject, insertUser } from './testSupport/projectFixtures'
import { d1OverSqlite, loadDatabaseSync, migratedSqlite } from './testSupport/sqliteD1'

/**
 * Every role against every ability, written out whole so a change to the table in
 * `projectRoles.ts` has to be made here as well, on purpose (ADR 0236 §1 points 8 and 9).
 */
const EXPECTED: Record<ProjectRole, Record<ProjectAbility, boolean>> = {
  owner: { read: true, comment: true, suggest: true, edit: true, share: true, 'change-role': true, 'remove-member': true, 'transfer-ownership': true, 'delete-project': true, 'delete-for-good': true, leave: false },
  editor: { read: true, comment: true, suggest: true, edit: true, share: true, 'change-role': true, 'remove-member': true, 'transfer-ownership': false, 'delete-project': false, 'delete-for-good': false, leave: true },
  commenter: { read: true, comment: true, suggest: true, edit: false, share: false, 'change-role': false, 'remove-member': false, 'transfer-ownership': false, 'delete-project': false, 'delete-for-good': false, leave: true },
  viewer: { read: true, comment: false, suggest: false, edit: false, share: false, 'change-role': false, 'remove-member': false, 'transfer-ownership': false, 'delete-project': false, 'delete-for-good': false, leave: true },
}

describe('may', () => {
  it('answers every role and every ability', () => {
    for (const role of PROJECT_ROLES) {
      for (const ability of PROJECT_ABILITIES) {
        expect({ role, ability, allowed: may(role, ability) }).toEqual({ role, ability, allowed: EXPECTED[role][ability] })
      }
    }
  })

  it('answers no to everything for someone with no role', () => {
    for (const ability of PROJECT_ABILITIES) expect(may(null, ability)).toBe(false)
  })

  it('gives sharing onward, role changes and removal to the owner and every editor, as Docs, Figma and Notion do', () => {
    for (const ability of ['share', 'change-role', 'remove-member'] as const) {
      expect(PROJECT_ROLES.filter((role) => may(role, ability))).toEqual(['owner', 'editor'])
    }
  })

  it('keeps transferring ownership and deleting the project to the owner alone', () => {
    for (const ability of ['transfer-ownership', 'delete-project', 'delete-for-good'] as const) {
      expect(PROJECT_ROLES.filter((role) => may(role, ability))).toEqual(['owner'])
    }
  })
})

describe('mayManageMember', () => {
  it('lets the owner and an editor change or remove anyone but the owner', () => {
    for (const actor of ['owner', 'editor'] as const) {
      for (const ability of ['change-role', 'remove-member'] as const) {
        expect(mayManageMember(actor, ability, 'owner')).toBe(false)
        for (const target of ['editor', 'commenter', 'viewer'] as const) expect(mayManageMember(actor, ability, target)).toBe(true)
      }
    }
  })

  it('lets a commenter, a viewer or nobody change no one', () => {
    for (const actor of ['commenter', 'viewer', null] as const) {
      for (const target of PROJECT_ROLES) {
        expect(mayManageMember(actor, 'change-role', target)).toBe(false)
        expect(mayManageMember(actor, 'remove-member', target)).toBe(false)
      }
    }
  })
})

describe('accessNow, for somebody with no limits', () => {
  const effectiveRole = (memberRole: ProjectRole | null, generalAccess: 'off' | 'viewer' | 'commenter' | 'editor') => accessNow({ memberRole, generalAccess, only: null, until: null }, 0)?.role ?? null

  it('is the membership when the link is off, and the link role for someone who is not a member', () => {
    for (const role of PROJECT_ROLES) expect(effectiveRole(role, 'off')).toBe(role)
    expect(effectiveRole(null, 'off')).toBeNull()
    expect(effectiveRole(null, 'viewer')).toBe('viewer')
    expect(effectiveRole(null, 'commenter')).toBe('commenter')
    expect(effectiveRole(null, 'editor')).toBe('editor')
  })

  it('is the stronger of the two when a member also has the link', () => {
    expect(effectiveRole('viewer', 'editor')).toBe('editor')
    expect(effectiveRole('commenter', 'viewer')).toBe('commenter')
    expect(effectiveRole('editor', 'editor')).toBe('editor')
    expect(effectiveRole('owner', 'editor')).toBe('owner')
  })
})

describe('the guards', () => {
  it('know the four roles and the four general-access values, and nothing else', () => {
    for (const role of PROJECT_ROLES) expect(isProjectRole(role)).toBe(true)
    for (const value of GENERAL_ACCESS_VALUES) expect(isGeneralAccess(value)).toBe(true)
    for (const value of ['admin', 'Owner', '', null, 3]) expect(isProjectRole(value)).toBe(false)
    for (const value of ['owner', 'on', '', null]) expect(isGeneralAccess(value)).toBe(false)
    for (const role of ['editor', 'commenter', 'viewer']) expect(isGrantableRole(role)).toBe(true)
    for (const value of ['owner', 'admin', '', null]) expect(isGrantableRole(value)).toBe(false)
  })
})

const DatabaseSync = await loadDatabaseSync()

const roleOn = async (...asked: [D1ProjectStore, string, string]) => (await accessOn(...asked, 0))?.role ?? null

describe.skipIf(!DatabaseSync)('accessOn, over the real tables in SQLite', () => {
  function build() {
    const sqlite = migratedSqlite(DatabaseSync!)
    for (const id of ['owner', 'editor', 'commenter', 'viewer', 'stranger']) insertUser(sqlite, id)
    insertProject(sqlite, 'p1', 'owner')
    insertMember(sqlite, 'p1', 'editor', 'editor')
    insertMember(sqlite, 'p1', 'commenter', 'commenter')
    insertMember(sqlite, 'p1', 'viewer', 'viewer')
    return { sqlite, store: new D1ProjectStore(d1OverSqlite(sqlite)) }
  }

  it('answers each member\'s own role, and none for a stranger or an unknown project', async () => {
    const { store } = build()
    expect(await roleOn(store, 'p1', 'owner')).toBe('owner')
    expect(await roleOn(store, 'p1', 'editor')).toBe('editor')
    expect(await roleOn(store, 'p1', 'commenter')).toBe('commenter')
    expect(await roleOn(store, 'p1', 'viewer')).toBe('viewer')
    expect(await roleOn(store, 'p1', 'stranger')).toBeNull()
    expect(await roleOn(store, 'no-such-project', 'owner')).toBeNull()
  })

  it('gives a stranger the link\'s role once general access is on', async () => {
    const { sqlite, store } = build()
    sqlite.prepare(`UPDATE shared_project SET general_access = 'commenter' WHERE id = 'p1'`).run()
    expect(await roleOn(store, 'p1', 'stranger')).toBe('commenter')
    expect(await roleOn(store, 'p1', 'viewer')).toBe('commenter')
    expect(await roleOn(store, 'p1', 'editor')).toBe('editor')
  })
})
