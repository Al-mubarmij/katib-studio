/**
 * EVERY PROJECT TYPE'S RECORDS ARE HERE BEFORE A TEST STARTS.
 *
 * In the studio a type's Formats, brief and hand-off arrive with a project of its kind
 * (`packages/packs/src/lateTypes.ts`). Hundreds of tests read a registry as they are loaded,
 * to run once for every Format, so each file begins with all of them. How they arrive is
 * `lateTypes.test.ts`'s to prove, which takes them away first.
 */
import { LATE_TYPES, addTypeData } from '@katib/packs'

addTypeData((await Promise.all(LATE_TYPES.map((late) => late.fetch()))).map(({ TYPE_DATA }) => TYPE_DATA))
