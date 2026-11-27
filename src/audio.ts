/**
 * All voice clips are downloaded and decoded once, before the homework starts, and played with the
 * Web Audio API: no waiting for the network in the middle of a sentence, so nothing stutters.
 * One clip at a time: starting a new one stops the old one at once.
 */
import type { Voice } from './content'

const base = import.meta.env.BASE_URL + 'audio/'
let ctx: AudioContext | null = null
const buffers = new Map<string, AudioBuffer>()
let current: AudioBufferSourceNode | null = null
let token = 0
const listeners = new Set<(k: string | null) => void>()
/** which clip is playing now (to light up its button) */
export function onPlaying(fn: (key: string | null) => void) {
  listeners.add(fn)
  return () => void listeners.delete(fn)
}
const emit = (k: string | null) => listeners.forEach((f) => f(k))
export const keyOf = (voice: Voice, text: string) => `${voice}|${text}`

/** Must be called from a tap (Start button): browsers only allow sound after the child touches the page. */
export async function loadAll(onProgress: (done: number, total: number) => void) {
  if (!ctx) {
    const nav = navigator as Navigator & { audioSession?: { type: string } }
    // iPhone: play even when the ring / silent switch is on silent
    if (nav.audioSession) nav.audioSession.type = 'playback'
    ctx = new AudioContext()
  }
  await ctx.resume()
  const manifest: Record<string, string> = await fetch(base + 'manifest.json').then((r) => r.json())
  const entries = Object.entries(manifest).filter(([k]) => !buffers.has(k))
  let done = Object.keys(manifest).length - entries.length
  const total = Object.keys(manifest).length
  onProgress(done, total)
  let next = 0
  const worker = async () => {
    while (next < entries.length) {
      const [k, file] = entries[next++]
      try {
        const data = await fetch(base + file).then((r) => r.arrayBuffer())
        buffers.set(k, trim(await ctx!.decodeAudioData(data)))
      } catch {
        /* a missing clip only means that button stays silent */
      }
      onProgress(++done, total)
    }
  }
  await Promise.all(Array.from({ length: 6 }, worker))
}

/** cut the silence the voice service leaves before and after the words, so nobody waits for nothing */
function trim(b: AudioBuffer): AudioBuffer {
  const ch = b.getChannelData(0)
  const lim = 0.012
  let a = 0
  while (a < ch.length && Math.abs(ch[a]) < lim) a++
  let z = ch.length - 1
  while (z > a && Math.abs(ch[z]) < lim) z--
  const pad = Math.round(b.sampleRate * 0.06)
  a = Math.max(0, a - pad)
  z = Math.min(ch.length, z + pad * 2)
  if (z - a < b.sampleRate * 0.2) return b
  const out = ctx!.createBuffer(b.numberOfChannels, z - a, b.sampleRate)
  for (let c = 0; c < b.numberOfChannels; c++) out.copyToChannel(b.getChannelData(c).subarray(a, z), c)
  return out
}

export function stop() {
  token++
  if (current) {
    current.onended = null
    try {
      current.stop()
    } catch {
      /* already stopped */
    }
    current = null
  }
  emit(null)
}

/** Play one clip. Resolves true when it ended by itself, false when something else stopped it. */
export function play(voice: Voice, text: string): Promise<boolean> {
  stop()
  const k = keyOf(voice, text)
  const buf = buffers.get(k)
  if (!ctx || !buf) return Promise.resolve(true)
  if (ctx.state !== 'running') ctx.resume()
  const my = token
  return new Promise((res) => {
    const src = ctx!.createBufferSource()
    src.buffer = buf
    src.connect(ctx!.destination)
    src.onended = () => {
      if (my !== token) return res(false)
      current = null
      emit(null)
      res(true)
    }
    current = src
    emit(k)
    src.start()
  })
}

/** English, then a short breath, then the Turkish. */
export async function playBoth(en: string, tr: string) {
  if (!(await play('en', en))) return false
  const my = token
  await new Promise((r) => setTimeout(r, 300))
  if (my !== token) return false
  return play('tr', tr)
}

// phones pause audio when the page is hidden; wake it up again on the next touch
if (typeof window !== 'undefined') window.addEventListener('pointerdown', () => ctx && ctx.state !== 'running' && ctx.resume())
