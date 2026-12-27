// The sound's loudness, read from the recording itself, and where it is quiet. No speech
// recognition anywhere: a pause is a stretch quieter than the rest of this recording.
async function readSound(bytes, { pause = 0.7 } = {}) {
  const ctx = new (window.AudioContext || window.webkitAudioContext)()
  const buf = await ctx.decodeAudioData(bytes)
  const x = buf.getChannelData(0), step = Math.round(buf.sampleRate / 50), env = []
  for (let i = 0; i < x.length; i += step) { let s = 0; for (let j = i; j < i + step && j < x.length; j++) s += x[j] * x[j]; env.push(Math.sqrt(s / step)) }
  const loud = [...env].sort((a, b) => a - b)[Math.floor(env.length * 0.95)] || 1
  const said = []; let cur = null
  env.forEach((v, i) => { const t = i / 50; if (v > loud * 0.06) { if (cur && t - cur[1] < pause) cur[1] = t + 0.02; else said.push(cur = [t, t + 0.02]) } })
  return { ctx, buf, length: buf.duration, env: env.map((v) => Math.min(1, v / loud)), said: said.filter(([a, b]) => b - a > 0.25).map(([a, b]) => [Math.max(0, a - 0.06), b + 0.12]) }
}
const bytesOf = (dataUrl) => Uint8Array.from(atob(dataUrl.split(',')[1]), (c) => c.charCodeAt(0)).buffer
const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`
function wave(canvas, env, from, to, { at = -1, on = '#E08A72', off = '#6d7079', rtl = false } = {}) {
  const r = devicePixelRatio || 1, w = canvas.clientWidth, h = canvas.clientHeight; if (!w) return
  if (canvas.width !== Math.round(w * r)) { canvas.width = Math.round(w * r); canvas.height = Math.round(h * r) }
  const c = canvas.getContext('2d'); c.setTransform(r, 0, 0, r, 0, 0); c.clearRect(0, 0, w, h)
  const n = Math.floor(w / 3)
  for (let k = 0; k < n; k++) { const a = Math.floor((from + (to - from) * k / n) * 50), b = Math.max(a + 1, Math.floor((from + (to - from) * (k + 1) / n) * 50)); let m = 0; for (let i = a; i < b; i++) m = Math.max(m, env[i] || 0)
    const t = from + (to - from) * k / n, y = Math.max(1.5, m * (h - 4)); c.fillStyle = t <= at ? on : off; c.fillRect(rtl ? w - k * 3 - 2 : k * 3, (h - y) / 2, 2, y) }
}
