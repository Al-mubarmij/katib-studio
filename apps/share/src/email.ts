/**
 * Email out of this Worker, behind one small interface with two implementations:
 * `CloudflareEmailSender` over Cloudflare Email Service's `send_email` binding
 * (`env.EMAIL` in `wrangler.jsonc`), and `RecordingEmailSender`, a fake that keeps what it
 * would have sent, for tests and for local development when no binding is configured.
 *
 * The binding's shape was checked against Cloudflare's own page on 2026-09-23
 * (developers.cloudflare.com/email-service/api/send-emails/workers-api/):
 * `env.EMAIL.send({ from, to, subject, text, html })` resolves to `{ messageId }` and
 * throws an `Error` with a `.code` such as `E_SENDER_NOT_VERIFIED` or
 * `E_RATE_LIMIT_EXCEEDED`. `SendEmailBinding` below is the one call this file makes,
 * narrower than the ambient `SendEmail` type on purpose, the way `index.ts` types
 * `SessionNamespace`: the real binding satisfies it, and a test can hand in a plain fake.
 */

export interface EmailSenderAddress {
  name: string
  email: string
}

export interface OutgoingEmail {
  from: EmailSenderAddress
  to: string
  subject: string
  text: string
  html: string
}

export interface EmailSender {
  send(email: OutgoingEmail): Promise<void>
}

/** The one call this file makes on the real `send_email` binding. */
export interface SendEmailBinding {
  send(message: { from: EmailSenderAddress; to: string; subject: string; text: string; html: string }): Promise<unknown>
}

export class CloudflareEmailSender implements EmailSender {
  constructor(private readonly binding: SendEmailBinding) {}

  async send(email: OutgoingEmail): Promise<void> {
    await this.binding.send({ from: email.from, to: email.to, subject: email.subject, text: email.text, html: email.html })
  }
}

export class RecordingEmailSender implements EmailSender {
  readonly sent: OutgoingEmail[] = []

  /** `onSend` lets local development see the message (and its code) in the Worker's own log. */
  constructor(private readonly onSend?: (email: OutgoingEmail) => void) {}

  async send(email: OutgoingEmail): Promise<void> {
    this.sent.push(email)
    this.onSend?.(email)
  }
}
