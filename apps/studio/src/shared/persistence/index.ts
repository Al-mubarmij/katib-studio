import { type DocumentRepository } from '@katib/core'
import { createIndexedDbRepository } from './indexeddbRepo'
import { createLocalStorageRepository } from './localStorageRepo'

export { createIndexedDbRepository } from './indexeddbRepo'
export { createLocalStorageRepository } from './localStorageRepo'
export {
  createIndexedDbProjectRepository,
  createLocalStorageProjectRepository,
  createProjectRepository,
} from './projectsStore'

/**
 * Select the durable storage adapter. IndexedDB is the production store; when it is
 * unavailable (private mode, disabled, or a non-browser context) we fall back to the
 * localStorage adapter. ADR 0011 names localStorage the always-available fallback;
 * ADR 0008 forbids shipping one half of a pair — so the fallback is wired, not just
 * written.
 */
export function createRepository(): DocumentRepository {
  const hasIndexedDb = typeof indexedDB !== 'undefined' && indexedDB !== null
  return hasIndexedDb ? createIndexedDbRepository() : createLocalStorageRepository()
}
