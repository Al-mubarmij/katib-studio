/**
 * The name the others see (S-18): the person's own name, or their address while the account has
 * none. An invitation's Open and a first code ask no name at the door (`first-time-name.md`
 * step 1), so an account shows its address until the person names it in Manage account, the
 * way the server names people everywhere it lists them (`shownName` in
 * `apps/share/src/projectsStore.ts`). The account menu's own head keeps "Account" in place of a
 * missing name (`account-menu.md` row 4); everywhere else the studio names a person, this does.
 */
export function shownName(person: { name: string; email: string }): string {
  return person.name.trim() === '' ? person.email : person.name
}
