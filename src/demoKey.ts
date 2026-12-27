import { useSyncExternalStore } from 'react'

// One key for everybody for now (user, 2026-12-27). This repo is public, so only the key's SHA-256 is kept here: README.md says how to change it.
// It keeps the page closed to passers-by; it is not protection, because the game's own files are served to anybody who knows their address.
export const DEMO_KEY_HASH = '47c5cf0785c9faab1157a29a3321407af2628cae46ab473d539f2437ec63cb58'
const SAVED = 'comfinette-demo-key'

let unlocked = false
try { unlocked = localStorage.getItem(SAVED) === DEMO_KEY_HASH } catch { /* no storage: the key is asked again */ }
const listeners = new Set<() => void>()
const subscribe = (listener: () => void) => { listeners.add(listener); return () => { listeners.delete(listener) } }

export const useUnlocked = () => useSyncExternalStore(subscribe, () => unlocked, () => false)

/** Capitals, spaces and dashes do not matter. */
export async function hashKey(text: string) {
  const bytes = new TextEncoder().encode(text.toUpperCase().replace(/[^A-Z0-9]/g, ''))
  return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', bytes)), byte => byte.toString(16).padStart(2, '0')).join('')
}

/** True when the key is right. The browser then remembers it until the key changes. */
export async function unlock(text: string) {
  if (await hashKey(text) !== DEMO_KEY_HASH) return false
  unlocked = true
  try { localStorage.setItem(SAVED, DEMO_KEY_HASH) } catch { /* open for this visit only */ }
  listeners.forEach(listener => listener())
  return true
}
