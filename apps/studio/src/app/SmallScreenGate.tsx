import type { ReactNode } from 'react'
import { useCompactShell } from '@/shared/useCompactShell'

/**
 * The public deployment's small-screen gate (ADR 0150; owner decision 2026-08-28):
 * on phone-shaped screens the deployed studio shows this full-screen notice instead
 * of the workspace — a half-ready phone studio spends the trust the gate protects.
 *
 * Precedent: the POSTURE — a serious editor deliberately not shipped on phones — is
 * Descript's desktop-only editor and Figma mobile's scoped-down, honestly-named app
 * (research/mobile-app-shell-and-navigation.md, checked 2026-08-25). The FORM reuses
 * the studio's own shipped shapes, not a new one: the full-screen notice of the
 * boundary fallback (ADR 0128) and the one compact breakpoint (`useCompactShell`,
 * ADR 0110) — one breakpoint, one meaning.
 *
 * Build-flag scoped, deliberately NOT `import.meta.env.PROD`: the e2e suite runs the
 * BUILT bundle (playwright.config.ts webServer), so a PROD-keyed gate would wall off
 * the Pixel-7 project and every mobile spec. Only a deployment build that sets
 * VITE_SMALL_SCREEN_GATE=1 gates; dev, unit tests, e2e and local preview never see
 * it, and the mobile build (ADR 0110) continues behind it unblocked. The gate lifts
 * by decision when the mobile acceptance bar is met — never by drift (ADR 0150).
 *
 * The notice is bilingual by exception to the English-first chrome rule (DEV-D-028):
 * it is a WALL, and a wall must explain itself to both halves of the audience. It
 * names no URL — the writer should reopen "this same address", which stays true on
 * the test channel (workers.dev) and after the domain cutover alike.
 */
export function SmallScreenGate({
  children,
  enabled = import.meta.env.VITE_SMALL_SCREEN_GATE === '1',
}: {
  children: ReactNode
  enabled?: boolean
}) {
  const compact = useCompactShell()
  if (!enabled || !compact) return <>{children}</>
  return (
    <main className="small-screen-gate">
      <div className="small-screen-gate-notice">
        <h1>Katib Studio needs a larger screen — for now.</h1>
        <p>
          Writing, timing, and packaging are built for desktop and tablet. The phone
          version isn&rsquo;t ready to our standard yet, and we&rsquo;d rather not hand
          you half a studio.
        </p>
        <p>Open this same address on a bigger screen.</p>
        <h2 lang="ar" dir="rtl">
          كاتب ستوديو يحتاج شاشة أوسع — حتى الآن.
        </h2>
        <p lang="ar" dir="rtl">
          الكتابة والتوقيت والتجهيز مبنيّة للحاسوب والجهاز اللوحي. نسخة الهاتف لم تبلغ
          بعد المستوى الذي نرضاه، ولن نقدّم لك نصفَ استوديو. افتح هذا العنوان نفسه على
          شاشة أوسع.
        </p>
      </div>
    </main>
  )
}
