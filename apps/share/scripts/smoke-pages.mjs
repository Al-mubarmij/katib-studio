#!/usr/bin/env node
/**
 * A live smoke check for the reader's link (L-1), against a running relay — NOT
 * part of `pnpm test`, and not run by the unit that wrote it. Plain Node, the
 * global `fetch` only, no dependency. Run it against `wrangler dev` (or a real
 * deploy) once that is up:
 *
 *   node apps/share/scripts/smoke-pages.mjs [baseUrl] [origin]
 *
 * `baseUrl` defaults to http://localhost:8787, `origin` to http://localhost:5175 —
 * both match this repo's `ALLOWED_ORIGINS` default in wrangler.jsonc. This is the
 * one thing that proves `HTMLRewriter` actually strips what `pageRewrite.ts` says
 * it strips and injects what it says it injects — see that file's own header for
 * why plain `vitest` cannot exercise it at all.
 *
 * Exit code 0 if every check passes, 1 otherwise. Output is plain lines, one
 * check per line.
 */

const baseUrl = process.argv[2] ?? 'http://localhost:8787'
const origin = process.argv[3] ?? 'http://localhost:5175'

let failed = false

function ok(label) {
  console.log(`ok - ${label}`)
}

function bad(label, detail) {
  failed = true
  console.log(`not ok - ${label}${detail ? `: ${detail}` : ''}`)
}

function check(label, condition, detail) {
  if (condition) ok(label)
  else bad(label, detail)
}

const FIXTURE_TEXT = 'The quick brown fox jumps over the lazy dog.'
const FIXTURE_HTML = `<!doctype html>
<html lang="en" dir="ltr">
<head>
  <meta charset="utf-8">
  <meta http-equiv="refresh" content="0">
  <script>window.__shouldBeStripped = true</script>
</head>
<body>
  <section class="handoff-section" data-section-id="s1">
    <h2>Scene one</h2>
    <pre class="script" dir="auto">${FIXTURE_TEXT}</pre>
  </section>
  <p>See also <a href="https://example.com/reference">this reference</a>.</p>
</body>
</html>`

async function main() {
  // 1. Create the page.
  const createResponse = await fetch(`${baseUrl}/api/pages`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: origin },
    body: JSON.stringify({ html: FIXTURE_HTML, forWhom: 'my editor', expiresInDays: 7, lang: 'en', dir: 'ltr' }),
  })
  check('creates a page', createResponse.status === 201, `status ${createResponse.status}`)
  const created = await createResponse.json()
  // The url names the public origin (configuration). The smoke run follows its PATH on the
  // runtime it was pointed at, which is how a local run reaches a local page.
  if (created?.url) created.url = baseUrl + new URL(created.url).pathname
  if (!created?.url || !created?.ownerKey || !created?.id) {
    bad('the create response carries a url, an owner key, and an id', JSON.stringify(created))
    process.exit(1)
  } else {
    ok('the create response carries a url, an owner key, and an id')
  }

  // 2. Fetch the served page.
  const pageResponse = await fetch(created.url)
  const pageBody = await pageResponse.text()
  check('the served page answers 200', pageResponse.status === 200, `status ${pageResponse.status}`)
  check('the banner names who it is for', pageBody.includes('my editor'), 'banner text not found')
  check('the banner says where it is from', pageBody.includes('Katib Studio'), 'attribution not found')
  check('the original <meta http-equiv> is stripped', !pageBody.includes('http-equiv'), 'http-equiv still present')
  check('the original <script> content is stripped', !pageBody.includes('__shouldBeStripped'), 'original script content still present')
  check('an external link gained rel="noreferrer noopener"', pageBody.includes('rel="noreferrer noopener"'), 'rel attribute not found')
  check('the section text itself survived, verbatim', pageBody.includes(FIXTURE_TEXT), 'fixture text not found')

  const csp = pageResponse.headers.get('Content-Security-Policy') ?? ''
  const nonceMatch = /'nonce-([^']+)'/.exec(csp)
  check('the CSP header carries a nonce', Boolean(nonceMatch), csp)
  const scriptTagMatch = /<script[^>]*nonce="([^"]+)"[^>]*src="\/assets\/comments\.js"/.exec(pageBody)
  check('the injected comments script tag carries the same nonce as the CSP header', Boolean(scriptTagMatch) && nonceMatch && scriptTagMatch[1] === nonceMatch[1], `csp=${nonceMatch?.[1]} tag=${scriptTagMatch?.[1]}`)

  // 3. Leave a comment, as a reader, no account.
  const readToken = created.url.split('/p/')[1]
  const commentBody = {
    sectionId: 's1', quote: 'quick', prefix: 'The ', suffix: ' brown', start: 4, end: 9,
    body: 'This word should be stronger.', authorName: 'Sam', authorDir: 'ltr',
  }
  const postComment = await fetch(`${baseUrl}/p/${readToken}/comments`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(commentBody),
  })
  check('a reader can leave a comment with no account', postComment.status === 201, `status ${postComment.status}`)

  const publicComments = await fetch(`${baseUrl}/p/${readToken}/comments`).then((r) => r.json())
  check('the comment reads back publicly', publicComments?.comments?.length === 1, JSON.stringify(publicComments))

  // 4. The owner reads state and comments.
  const authHeaders = { Authorization: `Bearer ${created.ownerKey}` }

  // An answer (ADR 0259 point 3): the page is told only that it was given, its sender who gave it.
  const postAnswer = await fetch(`${baseUrl}/p/${readToken}/answers`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ on: '1', said: 'approved', body: '', authorName: 'Sam', authorDir: 'ltr' }),
  })
  check('an answer can be given with no account', postAnswer.status === 201, `status ${postAnswer.status}`)
  const shownAnswers = await fetch(`${baseUrl}/p/${readToken}/answers`).then((r) => r.json())
  check('the page is not told who answered', shownAnswers?.answers?.length === 1 && !JSON.stringify(shownAnswers).includes('Sam'), JSON.stringify(shownAnswers))
  const ownerAnswers = await fetch(`${baseUrl}/api/pages/${created.id}/answers`, { headers: { ...authHeaders, Origin: origin } }).then((r) => r.json())
  check('the owner reads who answered', ownerAnswers?.answers?.[0]?.authorName === 'Sam', JSON.stringify(ownerAnswers))

  // An answer a phone sends again is the one it sent before (ADR 0258 point 15).
  const keyed = () => fetch(`${baseUrl}/p/${readToken}/answers`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ key: 'smoke-answer-sent-twice', on: '2', said: 'approved', body: '', authorName: 'Sam', authorDir: 'ltr' }),
  }).then((r) => r.json())
  const [once, twice] = [await keyed(), await keyed()]
  check('an answer sent twice is kept once', Boolean(once?.answer?.id) && once.answer.id === twice?.answer?.id, JSON.stringify([once, twice]))

  // Update (ADR 0258 point 14): the same address says the new words, and an open page can tell.
  const updated = await fetch(`${baseUrl}/api/pages/${created.id}`, { method: 'PUT', headers: { ...authHeaders, Origin: origin, 'Content-Type': 'application/json' }, body: JSON.stringify({ html: '<!doctype html><html lang="en"><body><main><p>Words sent again</p></main></body></html>' }) })
  check('a page is written again at its address', updated.status === 200, `status ${updated.status}`)
  const again = await fetch(`${baseUrl}/p/${readToken}?again`).then((r) => r.text())
  check('the address has the new words, and says when', again.includes('Words sent again') && again.includes('data-written'), again.slice(0, 200))
  // A picture beside the page (ADR 0258 point 4): put by the owner, read at the page's address, and gone with it.
  const jpeg = Uint8Array.from([0xff, 0xd8, 0xff, 0xe0, 0, 2, 0xff, 0xd9])
  const pictureName = [...new Uint8Array(await crypto.subtle.digest('SHA-256', jpeg))].map((byte) => byte.toString(16).padStart(2, '0')).join('')
  const put = await fetch(`${baseUrl}/api/pages/${created.id}/pictures/${pictureName}`, { method: 'PUT', headers: { ...authHeaders, Origin: origin, 'Content-Type': 'image/jpeg' }, body: jpeg })
  check('a picture is put beside the page', put.status === 200, `status ${put.status}`)
  const picture = await fetch(`${baseUrl}/p/${readToken}/pictures/${pictureName}`)
  check('the page has its picture', picture.status === 200 && picture.headers.get('content-type') === 'image/jpeg' && (await picture.arrayBuffer()).byteLength === jpeg.length, `status ${picture.status}`)

  const press = await fetch(`${baseUrl}/p/${readToken}/answers`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ on: 'post', said: 'published', body: '', authorName: '', authorDir: 'ltr' }) })
  check('Published can be pressed with no name', press.status === 201, `status ${press.status}`)

  const stateResponse = await fetch(`${baseUrl}/api/pages/${created.id}`, { headers: { ...authHeaders, Origin: origin } })
  const state = await stateResponse.json()
  check('the owner sees the comment counted in the page state', state?.commentCount === 1, JSON.stringify(state))

  const ownerCommentsBefore = await fetch(`${baseUrl}/api/pages/${created.id}/comments`, { headers: { ...authHeaders, Origin: origin } }).then((r) => r.json())
  check('the owner can read the comment directly', ownerCommentsBefore?.comments?.length === 1, JSON.stringify(ownerCommentsBefore))

  // 5. Take it back — immediate, and the reader's page is gone at once.
  const takeBack = await fetch(`${baseUrl}/api/pages/${created.id}/take-back`, { method: 'POST', headers: { ...authHeaders, Origin: origin } })
  check('the owner can take the page back', takeBack.status === 200, `status ${takeBack.status}`)

  const goneToReader = await fetch(created.url)
  check('the page is gone to a reader immediately after take-back', goneToReader.status === 410, `status ${goneToReader.status}`)

  const pictureGone = await fetch(`${baseUrl}/p/${readToken}/pictures/${pictureName}`)
  check('and its picture with it', pictureGone.status === 410 || pictureGone.status === 404, `status ${pictureGone.status}`)

  const ownerCommentsAfter = await fetch(`${baseUrl}/api/pages/${created.id}/comments`, { headers: { ...authHeaders, Origin: origin } }).then((r) => r.json())
  check('the comment is still readable by the owner after take-back', ownerCommentsAfter?.comments?.length === 1, JSON.stringify(ownerCommentsAfter))

  // 6. Delete everything.
  const deleteResponse = await fetch(`${baseUrl}/api/pages/${created.id}`, { method: 'DELETE', headers: { ...authHeaders, Origin: origin } })
  check('the owner can delete everything', deleteResponse.status === 200, `status ${deleteResponse.status}`)

  const stateAfterDelete = await fetch(`${baseUrl}/api/pages/${created.id}`, { headers: { ...authHeaders, Origin: origin } })
  check('the page is fully gone after delete', stateAfterDelete.status === 404, `status ${stateAfterDelete.status}`)

  // 7. The owner key alone is not enough without knowing the right page id, and a
  // wrong owner key on a real page is refused.
  const wrongKey = await fetch(`${baseUrl}/api/pages/${created.id}`, { headers: { Authorization: 'Bearer not-the-real-key', Origin: origin } })
  check('a wrong owner key is refused, even on a page id that once existed', wrongKey.status === 401 || wrongKey.status === 404, `status ${wrongKey.status}`)
}

main()
  .catch((error) => {
    failed = true
    console.log(`not ok - the smoke run itself failed: ${error.stack ?? error.message}`)
  })
  .finally(() => {
    process.exit(failed ? 1 : 0)
  })
