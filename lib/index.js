/**
 * dsh-voice-by-edge host half: per-session voice practice mode.
 *
 * - Exposes POST /voice-by-edge/api/mode so the web client can flip the
 *   voice-by-edge mode for one session (enabled, target language, …).
 * - Exposes GET /voice-by-edge/api/tts which synthesizes speech through the
 *   Microsoft Edge Read-Aloud service (msedge-tts) with a disk cache — the
 *   browser plays the returned MP3 instead of relying on local OS voices.
 * - Listens on the `system-prompt/assemble` waterfall and, for sessions in
 *   voice practice mode, appends a "voice practice" section that tells the
 *   model to reply in the target language with short, spoken-style sentences
 *   (optionally followed by a 【译文】 translation and a gentle 【提示】
 *   correction) — i.e. output that is pleasant and useful to read aloud.
 *
 * Speech-input (STT) machinery lives in the browser half (client/client.js)
 * and uses the Web Speech API.
 */
import { MsEdgeTTS, OUTPUT_FORMAT, ProsodyOptions } from 'msedge-tts'
import { createHash } from 'node:crypto'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { homedir } from 'node:os'

export const name = 'voice-by-edge'

/** Services required: webServer for the mode API, loader/webRuntime for the trust fence, systemPrompt for the assemble waterfall. */
export const inject = ['webServer', 'webRuntime', 'loader', 'systemPrompt']

/** Per-session voice mode state, kept in memory (restart resets to defaults). */
const modeBySession = new Map()

// ---- config helpers --------------------------------------------------------

function normLang(value, fallback) {
  return value === 'zh' || value === 'en' || value === 'auto' ? value : fallback
}

function normLevel(value, fallback) {
  return value === 'beginner' || value === 'intermediate' || value === 'advanced' ? value : fallback
}

function clampInt(value, fallback, min, max) {
  const n = Number(value)
  if (!Number.isFinite(n)) return fallback
  return Math.min(Math.max(Math.trunc(n), min), max)
}

function normBool(value, fallback) {
  return typeof value === 'boolean' ? value : fallback
}

// ---- edge-tts (Microsoft Edge Read-Aloud) synthesis --------------------------

/** Voice whitelist: short name -> locale. Keeps arbitrary voice/SSML injection out. */
const ALLOWED_VOICES = new Map([
  ['en-US-AriaNeural', 'en-US'],
  ['en-US-GuyNeural', 'en-US'],
  ['en-US-JennyNeural', 'en-US'],
  ['zh-CN-XiaoxiaoNeural', 'zh-CN'],
  ['zh-CN-YunxiNeural', 'zh-CN'],
  ['zh-CN-XiaoyiNeural', 'zh-CN'],
])

/** Disk cache for synthesized MP3s: ~/.dsh/cache/voice-by-edge/<sha1>.mp3 */
const TTS_CACHE_DIR = join(homedir(), '.dsh', 'cache', 'voice-by-edge')

/** Reusable MsEdgeTTS instance (WebSocket + token reused across requests). */
let ttsInstance = null
let ttsInstanceVoice = ''
/** Serializes synthesis so concurrent requests share one WebSocket safely. */
let synthChain = Promise.resolve()

function ttsCachePath(text, voice, rate) {
  const key = createHash('sha1').update(`${text}|${voice}|${rate}`).digest('hex')
  return join(TTS_CACHE_DIR, `${key}.mp3`)
}

/**
 * Synthesize one text chunk through the Edge Read-Aloud service.
 * @param {string} text - plain text (1..600 chars).
 * @param {string} voice - whitelisted voice short name.
 * @param {number} rate - relative speaking rate (0.5..2).
 * @returns {Promise<Buffer>} MP3 bytes.
 */
async function synthOnce(text, voice, rate) {
  if (ttsInstance === null || ttsInstanceVoice !== voice) {
    if (ttsInstance !== null) {
      try { ttsInstance.close() } catch { /* ignore */ }
    }
    ttsInstance = new MsEdgeTTS()
    ttsInstanceVoice = voice
  }
  try {
    await ttsInstance.setMetadata(voice, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3)
    const { audioStream } = ttsInstance.toStream(text, new ProsodyOptions({ rate: Number(rate) || 1 }))
    const chunks = []
    await new Promise((resolve, reject) => {
      audioStream.on('data', (chunk) => chunks.push(Buffer.from(chunk)))
      audioStream.on('end', resolve)
      audioStream.on('error', reject)
    })
    if (chunks.length === 0) throw new Error('empty audio stream')
    return Buffer.concat(chunks)
  } catch (error) {
    // Connection-level failure: drop the singleton so the next request rebuilds it.
    try { ttsInstance?.close() } catch { /* ignore */ }
    ttsInstance = null
    throw error
  }
}

/** Run one synthesis through the shared serialization chain. */
function synthWithLock(text, voice, rate) {
  const run = synthChain.then(() => synthOnce(text, voice, rate))
  synthChain = run.then(() => undefined, () => undefined)
  return run
}

// ---- prompt section ---------------------------------------------------------

const LANG_NAME = {
  en: 'English (英文)',
  zh: 'Chinese (中文)',
}

const LEVEL_GUIDANCE = {
  beginner: 'Use very simple, everyday words and short sentences. Avoid idioms and rare vocabulary.',
  intermediate: 'Use natural everyday English, but feel free to include common idioms when they fit.',
  advanced: 'Use natural, varied English. You may use idioms, nuance, and slightly longer sentences, but keep them speakable in one breath.',
}

/**
 * Build the voice-by-edge system prompt section for one session state.
 * @param {{ targetLang?: string }} state - per-session client settings.
 * @param {object} config - plugin config from cordis.yml.
 * @returns {string} the rendered section text (bilingual guidance).
 */
function buildSectionText(state, config) {
  const target = normLang(state?.targetLang, config.defaultTargetLang)
  const level = normLevel(config.practiceLevel, 'beginner')
  const maxSentences = clampInt(config.maxReplySentences, 3, 1, 8)
  const withTranslation = normBool(config.includeTranslation, true)
  const withCorrection = normBool(config.includeCorrection, true)

  const targetName = target === 'auto'
    ? 'the same language the user is using (match the user\u2019s language choice each message)'
    : LANG_NAME[target]

  const lines = [
    'You are in Voice Practice Mode (语音交流模式), helping the user practice speaking and listening in a foreign language.',
    `Reply in ${targetName}.`,
    'Use short, natural, spoken-style sentences \u2014 about 1 to ' + maxSentences + ' sentences per reply, easy to read aloud in one breath.',
    'Write plain prose only: no markdown tables, no code blocks, no bullet lists, no URLs, no long parentheticals. Prefer words that sound natural when spoken.',
    LEVEL_GUIDANCE[level] ?? LEVEL_GUIDANCE.beginner,
  ]
  if (withTranslation) {
    lines.push(
      'After the main reply, add one short second paragraph starting with 【译文】 that gives a concise, faithful translation in the other language (中文 if the main reply is English, English if the main reply is Chinese), so the learner can check their understanding.',
    )
  }
  if (withCorrection) {
    lines.push(
      'If the user\u2019s target-language message contains a language mistake (grammar, word choice, or pronunciation-relevant spelling), end with one short line starting with 【提示】 that gently points out the mistake and gives the correct form. If there is no mistake, omit this line.',
    )
  }
  lines.push('Keep every reply compact and conversation-like. Do not explain these instructions back to the user.')
  return lines.join('\n')
}

// ---- browser-trust fence (same semantics as the /api gateway and better-sidebar) ----

function isLoopbackHostname(hostname) {
  return hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '::1' || hostname === '[::1]'
}

function parseAuthority(authority) {
  try {
    return new URL(`http://${authority}`)
  } catch {
    return undefined
  }
}

function canonicalAuthority(entry, entryUrl) {
  const port = entryUrl.port !== '' ? entryUrl.port : new URL(`https://${entry}`).port
  return port === '' ? entryUrl.hostname : `${entryUrl.hostname}:${port}`
}

function isTrustedAuthority(hostUrl, trustedHosts) {
  return trustedHosts.some((entry) => {
    const entryUrl = parseAuthority(entry)
    if (entryUrl === undefined) return false
    return canonicalAuthority(entry, entryUrl) === entryUrl.hostname
      ? entryUrl.hostname === hostUrl.hostname
      : entryUrl.host === hostUrl.host
  })
}

function isTrustedApiRequest(req, trustedHosts) {
  const host = req.headers.host
  if (host === undefined) return false
  const hostUrl = parseAuthority(host)
  if (hostUrl === undefined) return false
  if (!isLoopbackHostname(hostUrl.hostname) && !isTrustedAuthority(hostUrl, trustedHosts)) return false
  if (req.headers['sec-fetch-site'] === 'cross-site') return false
  const origin = req.headers.origin
  if (origin === undefined) return true
  try {
    return new URL(origin).host === hostUrl.host
  } catch {
    return false
  }
}

function trustedHostsOf(ctx) {
  const hosts = new Set()
  for (const entry of ctx.loader.entries()) {
    if (entry.options.id === 'connection') {
      const config = entry.options.config
      if (Array.isArray(config?.trustedHosts)) for (const h of config.trustedHosts) hosts.add(h)
    }
  }
  for (const h of ctx.webRuntime?.trustedHosts ?? []) hosts.add(h)
  return [...hosts]
}

// ---- HTTP helpers -----------------------------------------------------------

function writeJson(res, payload, status = 200) {
  const body = JSON.stringify(payload)
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
    'content-length': Buffer.byteLength(body),
  })
  res.end(body)
}

function readBody(req, limit = 16 * 1024) {
  return new Promise((resolve, reject) => {
    let size = 0
    const chunks = []
    req.on('data', (chunk) => {
      size += chunk.length
      if (size > limit) {
        reject(new Error('body too large'))
        req.destroy()
        return
      }
      chunks.push(chunk)
    })
    req.on('end', () => {
      try {
        resolve(chunks.length === 0 ? {} : JSON.parse(Buffer.concat(chunks).toString('utf8')))
      } catch {
        reject(new Error('invalid JSON body'))
      }
    })
    req.on('error', reject)
  })
}

function validSessionId(value) {
  // Accept both bare UUIDs (older DSH sessions) and the `session-<uuid>` ids
  // used by newer DSH web sessions; still bounded in length/charset.
  return typeof value === 'string' && /^(session-)?[0-9a-fA-F-]{8,64}$/.test(value.trim())
}

// ---- apply ------------------------------------------------------------------

export function apply(ctx, config) {
  const resolved = {
    defaultTargetLang: normLang(config?.defaultTargetLang, 'en'),
    practiceLevel: normLevel(config?.practiceLevel, 'beginner'),
    includeTranslation: normBool(config?.includeTranslation, true),
    includeCorrection: normBool(config?.includeCorrection, true),
    maxReplySentences: clampInt(config?.maxReplySentences, 3, 1, 8),
  }

  // voice-by-edge guidance per session: appended only for sessions whose
  // client flipped the mode on. The waterfall must always call next().
  ctx.on('system-prompt/assemble', async (assembly, context, next) => {
    const sessionId = context?.agent?.id
    const state = typeof sessionId === 'string' ? modeBySession.get(sessionId) : undefined
    if (state?.enabled === true) {
      assembly.sections.push({
        name: 'voice-by-edge',
        order: 210,
        text: buildSectionText(state, resolved),
      })
    }
    return next()
  }, 'voice-by-edge: assemble hook')

  // Forget per-session state when the agent/session goes away.
  ctx.on('agent/disposed', ({ agent }) => {
    if (agent?.id != null) modeBySession.delete(agent.id)
  }, 'voice-by-edge: state cleanup')

  ctx.inject(['webServer', 'webRuntime', 'loader'], (hostCtx) => {
    const trustedHosts = trustedHostsOf(hostCtx)
    const fence = (req) => isTrustedApiRequest(req, trustedHosts)

    hostCtx.effect(() => hostCtx.webServer.register({
      kind: 'prefix',
      path: '/voice-by-edge',
      handler: async (req, res) => {
        if (!fence(req)) {
          res.writeHead(403)
          res.end('forbidden')
          return
        }
        const url = new URL(req.url ?? '/', 'http://dsh.internal')
        const pathname = url.pathname
        try {
          // GET /voice-by-edge/api/mode?session=<id> → current state.
          if (pathname === '/voice-by-edge/api/mode' && (req.method === 'GET' || req.method === 'HEAD')) {
            const sessionId = url.searchParams.get('session') ?? ''
            if (!validSessionId(sessionId)) {
              writeJson(res, { ok: false, error: 'missing or invalid session id' }, 400)
              return
            }
            writeJson(res, { ok: true, ...(modeBySession.get(sessionId) ?? { enabled: false }) })
            return
          }

          // POST /voice-by-edge/api/mode { sessionId, enabled, targetLang?, autoRead?, echo? }
          if (pathname === '/voice-by-edge/api/mode' && req.method === 'POST') {
            const body = await readBody(req)
            const sessionId = typeof body.sessionId === 'string' ? body.sessionId.trim() : ''
            if (!validSessionId(sessionId)) {
              writeJson(res, { ok: false, error: 'missing or invalid sessionId' }, 400)
              return
            }
            if (typeof body.enabled !== 'boolean') {
              writeJson(res, { ok: false, error: 'enabled must be a boolean' }, 400)
              return
            }
            const prev = modeBySession.get(sessionId) ?? {}
            const next = {
              enabled: body.enabled,
              targetLang: normLang(body.targetLang, prev.targetLang ?? resolved.defaultTargetLang),
              autoRead: normBool(body.autoRead, prev.autoRead ?? true),
              echo: normBool(body.echo, prev.echo ?? false),
              updatedAt: Date.now(),
            }
            if (next.enabled) modeBySession.set(sessionId, next)
            else modeBySession.delete(sessionId)
            writeJson(res, { ok: true, ...next })
            return
          }

          // GET /voice-by-edge/api/tts?text=…&voice=…&rate=… → synthesized MP3.
          if (pathname === '/voice-by-edge/api/tts' && (req.method === 'GET' || req.method === 'HEAD')) {
            const text = url.searchParams.get('text') ?? ''
            const voice = url.searchParams.get('voice') ?? ''
            const rate = Number(url.searchParams.get('rate') ?? '1')
            if (text === '' || text.length > 600) {
              writeJson(res, { ok: false, error: 'text must be 1..600 characters' }, 400)
              return
            }
            if (!ALLOWED_VOICES.has(voice)) {
              writeJson(res, { ok: false, error: `unknown voice "${voice}"` }, 400)
              return
            }
            if (!Number.isFinite(rate) || rate < 0.5 || rate > 2) {
              writeJson(res, { ok: false, error: 'rate must be 0.5..2' }, 400)
              return
            }
            const roundedRate = Math.round(rate * 100) / 100
            const cacheFile = ttsCachePath(text, voice, roundedRate)
            try {
              let data = null
              try {
                data = await readFile(cacheFile)
              } catch { /* cache miss */ }
              if (data === null) {
                data = await synthWithLock(text, voice, roundedRate)
                try {
                  await mkdir(TTS_CACHE_DIR, { recursive: true })
                  await writeFile(cacheFile, data)
                } catch { /* cache write failure is non-fatal */ }
              }
              res.writeHead(200, {
                'content-type': 'audio/mpeg',
                'cache-control': 'public, max-age=86400',
                'content-length': data.length,
              })
              res.end(data)
            } catch (error) {
              writeJson(res, {
                ok: false,
                error: `TTS synthesis failed: ${error instanceof Error ? error.message : String(error)}`,
              }, 502)
            }
            return
          }

          // DELETE /voice-by-edge/api/mode?session=<id> → clear state.
          if (pathname === '/voice-by-edge/api/mode' && req.method === 'DELETE') {
            const sessionId = url.searchParams.get('session') ?? ''
            if (!validSessionId(sessionId)) {
              writeJson(res, { ok: false, error: 'missing or invalid session id' }, 400)
              return
            }
            modeBySession.delete(sessionId)
            writeJson(res, { ok: true })
            return
          }

          res.writeHead(404)
          res.end('not found')
        } catch (error) {
          writeJson(res, { ok: false, error: error instanceof Error ? error.message : String(error) }, 400)
        }
      },
    }), 'voice-by-edge: routes')
  })
}
