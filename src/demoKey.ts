import { useSyncExternalStore } from 'react'

// One key per person, for two devices (user, 2026-12-28). The keys are in Firestore, in `demo-keys`: README.md says how to make and give them, and docs/demo-keys.rules what a visitor may do.
// It keeps the page closed to passers-by; it is not protection, because the game's own files are served to anybody who knows their address.
const PROJECT = 'workhero-44df5'
// The web app's key: it only names the project and is public by design.
const API_KEY = 'AIzaSyC8M_H_PfNx1_PkQeAnvHOexNTh_5uGyzk'
const DOCUMENT = `projects/${PROJECT}/databases/(default)/documents/demo-keys/`
const FIRESTORE = 'https://firestore.googleapis.com/v1/'
const MOST_DEVICES = 2
const SAVED = 'comfinette-demo-pass'

export type KeyAnswer = 'ok' | 'wrong' | 'used' | 'blocked' | 'offline'
type Pass = { key: string; device: string; refresh: string }
type KeyDocument = { updateTime: string; fields: { status?: { stringValue: string }; devices?: { arrayValue: { values?: { stringValue: string }[] } } } }

let pass = read()
const listeners = new Set<() => void>()
const subscribe = (listener: () => void) => { listeners.add(listener); return () => { listeners.delete(listener) } }

export const useUnlocked = () => useSyncExternalStore(subscribe, () => pass?.key !== undefined, () => false)

/** Capitals, spaces and dashes do not matter. */
export const cleanKey = (text: string) => text.toUpperCase().replace(/[^A-Z0-9]/g, '')

/** Asks Firestore about the key and takes one of its two places for this browser, which then remembers it. */
export async function unlock(text: string): Promise<KeyAnswer> {
  const key = cleanKey(text)
  if (!key) return 'wrong'
  try {
    const visitor = await signIn()
    const answer = await claim(key, visitor)
    if (answer === 'ok') keep({ key, device: visitor.device, refresh: visitor.refresh })
    return answer
  } catch {
    return 'offline'
  }
}

/** Closes the game again when a remembered key was blocked. Without a connection the browser is believed. */
export async function checkAgain() {
  if (!pass) return
  const { key } = pass
  const answer = await unlock(key)
  if (answer !== 'ok' && answer !== 'offline') keep(null)
}

async function claim(key: string, visitor: { device: string; token: string }): Promise<KeyAnswer> {
  // Twice, because another device may take a place between the reading and the writing.
  for (let attempt = 0; attempt < 2; attempt++) {
    const found = await fetch(FIRESTORE + DOCUMENT + key, { headers: { Authorization: 'Bearer ' + visitor.token } })
    if (found.status === 404) return 'wrong'
    const { fields, updateTime } = await answerOf<KeyDocument>(found)
    const status = fields.status?.stringValue
    if (status === 'blocked') return 'blocked'
    if (status !== 'given' && status !== 'used') return 'wrong'
    const devices = fields.devices?.arrayValue.values ?? []
    if (devices.some(device => device.stringValue === visitor.device)) return 'ok'
    if (devices.length >= MOST_DEVICES) return 'used'
    const taken = await fetch(`${FIRESTORE}projects/${PROJECT}/databases/(default)/documents:commit`, {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + visitor.token, 'Content-Type': 'application/json' },
      body: JSON.stringify({ writes: [{
        update: { name: DOCUMENT + key, fields: { status: { stringValue: 'used' }, devices: { arrayValue: { values: [...devices, { stringValue: visitor.device }] } } } },
        updateMask: { fieldPaths: ['status', 'devices'] },
        updateTransforms: [{ fieldPath: 'usedAt', setToServerValue: 'REQUEST_TIME' }],
        currentDocument: { updateTime },
      }] }),
    })
    if (taken.ok) return 'ok'
  }
  throw new Error('The key could not be taken')
}

// The browser is a device to Firestore: an account without a name, made once and kept with the key.
async function signIn() {
  if (pass) {
    const again = await fetch('https://securetoken.googleapis.com/v1/token?key=' + API_KEY, {
      method: 'POST', body: new URLSearchParams({ grant_type: 'refresh_token', refresh_token: pass.refresh }),
    })
    const { id_token, refresh_token, user_id } = await answerOf<{ id_token: string; refresh_token: string; user_id: string }>(again)
    return { token: id_token, refresh: refresh_token, device: user_id }
  }
  visitor ??= await answerOf<{ idToken: string; refreshToken: string; localId: string }>(await fetch('https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=' + API_KEY, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ returnSecureToken: true }),
  }))
  return { token: visitor.idToken, refresh: visitor.refreshToken, device: visitor.localId }
}

// Kept for the visit, so a mistyped key does not make a new account on every try.
let visitor: { idToken: string; refreshToken: string; localId: string } | undefined

async function answerOf<T>(response: Response) {
  if (!response.ok) throw new Error('HTTP ' + response.status)
  return await response.json() as T
}

function read(): Pass | null {
  try { return JSON.parse(localStorage.getItem(SAVED) ?? 'null') } catch { return null }
}

function keep(next: Pass | null) {
  pass = next
  try {
    if (next) localStorage.setItem(SAVED, JSON.stringify(next))
    else localStorage.removeItem(SAVED)
  } catch { /* open for this visit only */ }
  listeners.forEach(listener => listener())
}
