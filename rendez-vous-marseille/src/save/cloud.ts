import type { SupabaseClient } from '@supabase/supabase-js'
import { toSave, type Save } from './save'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY
const TABLE = 'marseille_saves'
// Eigener Name: Auf hopfllg.github.io teilen sich alle Spiele einen Browserspeicher.
// Ohne ihn würden andere Spiele mit demselben Supabase-Projekt diese Sitzung übernehmen.
const AUTH_KEY = 'rendez-vous-marseille:session'

let client: Promise<SupabaseClient> | undefined
const connect = () =>
  (client ??= import('@supabase/supabase-js').then(({ createClient }) =>
    createClient(url!, key!, {
      auth: { storageKey: AUTH_KEY, detectSessionInUrl: false },
      global: { fetch: (input, init) => fetch(input, { ...init, signal: init?.signal ?? AbortSignal.timeout(8000) }) },
    }),
  ).catch((error: unknown) => {
    client = undefined
    throw error
  }))

/** Stand einer bestehenden Sitzung. Nur nötig, wenn der Browser keinen eigenen Stand hat. */
export async function readCloud(): Promise<Save | null> {
  if (!url || !key || !hasSession()) return null
  try {
    const { data } = await (await connect()).from(TABLE).select('hints,position,finished').maybeSingle()
    return toSave(data)
  } catch {
    return null
  }
}

function hasSession() {
  try {
    return localStorage.getItem(AUTH_KEY) !== null
  } catch {
    return false
  }
}

let waiting: Save | undefined
let busy = false
let refused = false

/** Meldet sich bei Bedarf anonym an und sichert den neuesten Stand. Fehler stören das Spiel nie. */
export async function writeCloud(save: Save, onStatus: (online: boolean) => void) {
  if (!url || !key) return
  waiting = save
  if (busy || refused) return
  busy = true
  let next: Save | undefined
  try {
    while ((next = waiting)) {
      waiting = undefined
      await push(next)
    }
    onStatus(true)
  } catch {
    waiting ??= next
    // Kein Dauerfeuer bei Ausfall: Der nächste Versuch folgt beim Neuladen oder wenn das Netz zurückkommt.
    refused = true
    onStatus(false)
  } finally {
    busy = false
  }
}

async function push(save: Save) {
  const supabase = await connect()
  let { data: { session } } = await supabase.auth.getSession()
  if (!session) {
    const { data, error } = await supabase.auth.signInAnonymously()
    if (error) throw error
    session = data.session
  }
  if (!session) throw new Error('Keine Sitzung')
  const { error, status } = await supabase.from(TABLE).upsert({ user_id: session.user.id, ...save })
  if (!error) return
  // Sitzung gelöscht oder abgelaufen: vergessen, damit der nächste Versuch eine neue beginnt.
  if (status === 401 || error.code === '23503') await supabase.auth.signOut({ scope: 'local' })
  throw error
}

/** Versucht es erneut, sobald das Gerät wieder online ist. */
export function retryWhenOnline(onStatus: (online: boolean) => void) {
  const retry = () => {
    refused = false
    if (waiting) void writeCloud(waiting, onStatus)
  }
  window.addEventListener('online', retry)
  return () => window.removeEventListener('online', retry)
}
