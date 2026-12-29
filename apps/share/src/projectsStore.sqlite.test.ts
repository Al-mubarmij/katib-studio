/**
 * Shared projects (S-2) — `migrations/0003_shared_projects.sql` and `PROJECTS_SQL`, run
 * through `D1ProjectStore` against a real SQLite engine (`node:sqlite`, via the D1-shaped
 * adapter in `testSupport/sqliteD1.ts`), the way `pagesStore.sqlite.test.ts` proves the
 * reader's link's SQL. Skips itself where `node:sqlite` is unavailable.
 */

import { describe, expect, it } from 'vitest'
import { D1ProjectStore, D1SharingStore, releaseProjectsBeforeAccountDeletion } from './projectsStore'
import { count, insertAccessRequest, insertInvitation, insertMember, insertProject, insertUser } from './testSupport/projectFixtures'
import { d1OverSqlite, loadDatabaseSync, migratedSqlite } from './testSupport/sqliteD1'

const DatabaseSync = await loadDatabaseSync()

function build() {
  const sqlite = migratedSqlite(DatabaseSync!)
  for (const id of ['ana', 'ben', 'cy']) insertUser(sqlite, id)
  return { sqlite, store: new D1ProjectStore(d1OverSqlite(sqlite)) }
}

describe.skipIf(!DatabaseSync)('the shared-project tables', () => {
  it('refuse a second owner on one project', () => {
    const { sqlite } = build()
    insertProject(sqlite, 'p1', 'ana')
    expect(() => insertMember(sqlite, 'p1', 'ben', 'owner')).toThrow(/UNIQUE/)
    insertMember(sqlite, 'p1', 'ben', 'editor')
  })

  it('refuse a role, a general access or a request state outside the four, and ownership by invitation', () => {
    const { sqlite } = build()
    insertProject(sqlite, 'p1', 'ana')
    expect(() => insertMember(sqlite, 'p1', 'ben', 'admin' as never)).toThrow(/CHECK/)
    expect(() => sqlite.prepare(`UPDATE shared_project SET general_access = 'owner' WHERE id = 'p1'`).run()).toThrow(/CHECK/)
    expect(() => sqlite.prepare(`INSERT INTO invitation (id, project_id, email, role, invited_by, token_hash, created_at, expires_at) VALUES ('i1', 'p1', 'x@example.com', 'owner', 'ana', 'h', 0, 1)`).run()).toThrow(/CHECK/)
    expect(() => sqlite.prepare(`INSERT INTO access_request (project_id, user_id, created_at, state) VALUES ('p1', 'ben', 0, 'maybe')`).run()).toThrow(/CHECK/)
  })

  it('refuse a member, a project or a request for a person or project that does not exist', () => {
    const { sqlite } = build()
    expect(() => insertProject(sqlite, 'p1', 'nobody')).toThrow(/FOREIGN KEY/)
    insertProject(sqlite, 'p2', 'ana')
    expect(() => insertMember(sqlite, 'p2', 'nobody', 'viewer')).toThrow(/FOREIGN KEY/)
    expect(() => insertMember(sqlite, 'no-project', 'ben', 'viewer')).toThrow(/FOREIGN KEY/)
    expect(() => insertAccessRequest(sqlite, 'p2', 'nobody')).toThrow(/FOREIGN KEY/)
  })

  it('refuse to delete a person who is still a member anywhere, so nobody is ever left owning nothing', () => {
    const { sqlite } = build()
    insertProject(sqlite, 'p1', 'ana')
    expect(() => sqlite.prepare(`DELETE FROM "user" WHERE id = 'ana'`).run()).toThrow(/FOREIGN KEY/)
  })
})

describe.skipIf(!DatabaseSync)('D1ProjectStore', () => {
  it('reads a project\'s general access and one person\'s membership in one query', async () => {
    const { sqlite, store } = build()
    insertProject(sqlite, 'p1', 'ana', 'viewer')
    insertMember(sqlite, 'p1', 'ben', 'commenter')
    expect(await store.accessFor('p1', 'ana')).toEqual({ generalAccess: 'viewer', memberRole: 'owner', only: null, until: null })
    expect(await store.accessFor('p1', 'ben')).toEqual({ generalAccess: 'viewer', memberRole: 'commenter', only: null, until: null })
    expect(await store.accessFor('p1', 'cy')).toEqual({ generalAccess: 'viewer', memberRole: null, only: null, until: null })
    expect(await store.accessFor('nope', 'ana')).toBeNull()
  })

  it('lists every project a person owns, shared with others or not, and none they are only in (S-12)', async () => {
    const { sqlite, store } = build()
    insertProject(sqlite, 'alone', 'ana')
    insertProject(sqlite, 'shared', 'ana')
    insertMember(sqlite, 'shared', 'ben', 'viewer')
    expect((await store.projectsOwned('ana')).sort()).toEqual(['alone', 'shared'])
    expect(await store.projectsOwned('ben')).toEqual([])
  })

  it('exports one person\'s memberships, sent invitations and access requests — nobody else\'s (S-4)', async () => {
    const { sqlite, store } = build()
    insertProject(sqlite, 'anas-own', 'ana') // a membership by ownership
    insertProject(sqlite, 'bens', 'ben')
    insertMember(sqlite, 'bens', 'ana', 'editor') // a membership by invitation accepted
    insertInvitation(sqlite, 'inv-1', 'anas-own', 'ana', 'guest@example.com')
    insertAccessRequest(sqlite, 'bens', 'ana')
    // Ben's own rows, to prove they stay out of Ana's export.
    insertInvitation(sqlite, 'inv-2', 'bens', 'ben', 'other@example.com')
    insertAccessRequest(sqlite, 'anas-own', 'ben')

    const exported = await store.exportFor('ana')
    expect(exported.memberships).toHaveLength(2)
    expect(exported.memberships).toEqual(
      expect.arrayContaining([
        { projectId: 'anas-own', projectName: 'Project anas-own', role: 'owner', addedAt: expect.any(Number) },
        { projectId: 'bens', projectName: 'Project bens', role: 'editor', addedAt: expect.any(Number) },
      ]),
    )
    expect(exported.invitationsSent).toEqual([
      { id: 'inv-1', projectId: 'anas-own', email: 'guest@example.com', role: 'editor', createdAt: expect.any(Number), expiresAt: expect.any(Number), acceptedAt: null },
    ])
    expect(exported.accessRequests).toEqual([{ projectId: 'bens', createdAt: expect.any(Number), state: 'pending', note: '' }])

    // Someone who belongs to nothing gets three empty lists, not an error.
    expect(await store.exportFor('cy')).toEqual({ memberships: [], invitationsSent: [], accessRequests: [], pagesOpened: [] })
  })
})

describe.skipIf(!DatabaseSync)('the owner\'s Trash and the project\'s name (S-12)', () => {
  it('moves a project to the Trash once, lists it trashed for everyone in it, and restores it', async () => {
    const { sqlite } = build()
    const sharing = new D1SharingStore(d1OverSqlite(sqlite))
    insertProject(sqlite, 'p1', 'ana')
    insertMember(sqlite, 'p1', 'ben', 'viewer')
    expect(await sharing.trashProject('p1', 5)).toBe(true)
    expect(await sharing.trashProject('p1', 9)).toBe(false)
    expect((await sharing.project('p1'))!.trashedAt).toBe(5)
    expect(await sharing.projectsFor('ana', 0)).toEqual([expect.objectContaining({ id: 'p1', role: 'owner', trashedAt: 5, members: 2 })])
    expect(await sharing.projectsFor('ben', 0)).toEqual([expect.objectContaining({ id: 'p1', role: 'viewer', trashedAt: 5, sharedAt: expect.any(Number) })])
    // Still open to the others while it waits there.
    expect(await sharing.accessFor('p1', 'ben')).toEqual({ generalAccess: 'off', memberRole: 'viewer', only: null, until: null })
    expect(await sharing.restoreProject('p1')).toBe(true)
    expect(await sharing.restoreProject('p1')).toBe(false)
    expect((await sharing.project('p1'))!.trashedAt).toBeNull()
  })

  it("lists each project's type, and none for a project whose record named none (S-12b)", async () => {
    const { sqlite } = build()
    const sharing = new D1SharingStore(d1OverSqlite(sqlite))
    const projects = new D1ProjectStore(d1OverSqlite(sqlite))
    await projects.createProject({ id: 'typed', name: 'Episode 12', ownerUserId: 'ana', at: 5, type: 'project.long-video' })
    insertProject(sqlite, 'older', 'ana')
    const listed = await sharing.projectsFor('ana', 0)
    expect(listed.find((project) => project.id === 'typed')!.type).toBe('project.long-video')
    expect(listed.find((project) => project.id === 'older')!.type).toBeNull()
  })

  it('renames the project in every list', async () => {
    const { sqlite } = build()
    const sharing = new D1SharingStore(d1OverSqlite(sqlite))
    insertProject(sqlite, 'p1', 'ana')
    await sharing.rename('p1', 'Episode 13')
    expect((await sharing.projectsFor('ana', 0))[0]!.name).toBe('Episode 13')
  })
})

describe.skipIf(!DatabaseSync)('releaseProjectsBeforeAccountDeletion', () => {
  it('deletes a project the person owns that others are in, for everyone in it, with its data (S-12)', async () => {
    const { sqlite, store } = build()
    insertProject(sqlite, 'shared', 'ana')
    insertMember(sqlite, 'shared', 'ben', 'editor')
    insertInvitation(sqlite, 'inv-shared', 'shared', 'ana')
    insertProject(sqlite, 'alone', 'ana')

    const purged: string[] = []
    await releaseProjectsBeforeAccountDeletion(store, 'ana', async (projectId) => {
      purged.push(projectId)
      return true
    })
    expect(purged.sort()).toEqual(['alone', 'shared'])
    expect(count(sqlite, `SELECT COUNT(*) AS n FROM shared_project`)).toBe(0)
    expect(count(sqlite, `SELECT COUNT(*) AS n FROM project_member`)).toBe(0)
    expect(count(sqlite, `SELECT COUNT(*) AS n FROM invitation`)).toBe(0)
  })

  it('removes the person\'s memberships and requests, the projects they own, and their name on invitations', async () => {
    const { sqlite, store } = build()
    insertProject(sqlite, 'anas-own', 'ana')
    insertInvitation(sqlite, 'inv-own', 'anas-own', 'ana')
    insertProject(sqlite, 'bens', 'ben')
    insertMember(sqlite, 'bens', 'ana', 'editor')
    insertMember(sqlite, 'bens', 'cy', 'viewer')
    insertInvitation(sqlite, 'inv-bens', 'bens', 'ana') // sent while ana owned it, before a transfer
    insertProject(sqlite, 'cys', 'cy')
    insertAccessRequest(sqlite, 'cys', 'ana')
    // S-8: a transfer of ownership waiting for ana, on someone else's project.
    sqlite.prepare(`INSERT INTO ownership_transfer (project_id, from_user_id, to_user_id, created_at) VALUES ('bens', 'ben', 'ana', 1)`).run()

    const purged: string[] = []
    await releaseProjectsBeforeAccountDeletion(store, 'ana', async (projectId) => {
      purged.push(projectId)
      return true
    })
    // The project ana owned leaves the server with its data (S-8), no one else's.
    expect(purged).toEqual(['anas-own'])
    expect(count(sqlite, `SELECT COUNT(*) AS n FROM ownership_transfer`)).toBe(0)

    expect(count(sqlite, `SELECT COUNT(*) AS n FROM shared_project WHERE id = 'anas-own'`)).toBe(0)
    expect(count(sqlite, `SELECT COUNT(*) AS n FROM invitation WHERE id = 'inv-own'`)).toBe(0)
    expect(count(sqlite, `SELECT COUNT(*) AS n FROM project_member WHERE user_id = 'ana'`)).toBe(0)
    expect(count(sqlite, `SELECT COUNT(*) AS n FROM access_request WHERE user_id = 'ana'`)).toBe(0)
    expect(count(sqlite, `SELECT COUNT(*) AS n FROM invitation WHERE id = 'inv-bens' AND invited_by IS NULL`)).toBe(1)
    // Everyone else's projects and memberships are untouched.
    expect(count(sqlite, `SELECT COUNT(*) AS n FROM shared_project WHERE id IN ('bens', 'cys')`)).toBe(2)
    expect(count(sqlite, `SELECT COUNT(*) AS n FROM project_member WHERE project_id = 'bens'`)).toBe(2)
    // And now the account itself can go: nothing refers to it any more.
    sqlite.prepare(`DELETE FROM "user" WHERE id = 'ana'`).run()
    expect(count(sqlite, `SELECT COUNT(*) AS n FROM "user" WHERE id = 'ana'`)).toBe(0)
  })
})
