/** A control a role cannot use stays, greyed, and says why (ADR 0236 §1.8). Not a `.spec` file. */
import { expect, type Locator } from '@playwright/test'

export const MAY_NOT = {
  viewer: 'You can view this project but not change it.',
  commenter: 'You can comment on this project but not change it.',
} as const

/** Each of these stands here, greyed, described by the role's sentence; a text field is read-only. */
export async function expectGreyed(controls: Locator, role: keyof typeof MAY_NOT = 'viewer'): Promise<void> {
  await expect(controls.first()).toBeAttached()
  for (const control of await controls.all()) {
    await expect(control).toHaveAttribute('aria-disabled', 'true')
    await expect(control).toHaveAccessibleDescription(new RegExp(MAY_NOT[role].replace('.', '\\.')))
    if (await control.evaluate((element) => element.matches('textarea, input[type="text"], input:not([type])'))) await expect(control).toHaveJSProperty('readOnly', true)
  }
}
