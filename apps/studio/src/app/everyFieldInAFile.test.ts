import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { expect, it } from 'vitest'
import { DOCUMENT_FIELD_HOMES } from '@katib/core/sharedProject'

/**
 * A project file keeps the fields its reader names, so one it does not name is lost from every
 * downloaded copy and every duplicate, with nothing said. `DOCUMENT_FIELD_HOMES` holds every field
 * of a document or does not compile; a section's and a material's are `ktb.test.ts`'s.
 */
it('the reader of a project file names every field of a document', () => {
  const source = readFileSync(resolve(dirname(fileURLToPath(import.meta.url)), '../../../../packages/core/src/ktb.ts'), 'utf8')
  const reader = source.slice(source.indexOf('function parseVersionSnapshot'), source.indexOf('Validate relationships that span the complete'))
  expect(reader.length).toBeGreaterThan(5000)
  const named = (field: string) => new RegExp(`snapshot\\.${field}\\b|'${field}'|^    ${field}\\b`, 'm').test(reader)
  expect(Object.keys(DOCUMENT_FIELD_HOMES).filter((field) => !named(field))).toEqual([])
})
