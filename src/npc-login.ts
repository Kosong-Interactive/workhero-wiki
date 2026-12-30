// One shared username and password for /npc-creator, checked in the browser. This repo is public and holds only a salted hash of the two together: a light lock, not real security,
// so the password must not be one used anywhere else. Set it with `npm run npc-login`; an empty hash keeps the page closed.
import login from './npc-login.json'

const REMEMBER = 'comfinette-npc-creator'

const bytes = (hex: string) => Uint8Array.from(hex.match(/../g) ?? [], pair => parseInt(pair, 16))
const hex = (data: ArrayBuffer) => Array.from(new Uint8Array(data), byte => byte.toString(16).padStart(2, '0')).join('')

export const isOpen = login.hash.length > 0

export async function hashOf(username: string, password: string, salt: string, rounds: number) {
  const text = new TextEncoder().encode(JSON.stringify([username.trim().toLowerCase(), password]))
  const key = await crypto.subtle.importKey('raw', text, 'PBKDF2', false, ['deriveBits'])
  return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: bytes(salt), iterations: rounds }, key, 256))
}

/** True when the two are right; this browser then stays signed in until the login changes. */
export async function signIn(username: string, password: string) {
  if (!isOpen || (await hashOf(username, password, login.salt, login.rounds)) !== login.hash) return false
  try { localStorage.setItem(REMEMBER, login.hash) } catch { /* a private window asks again next time */ }
  return true
}

export function isSignedIn() {
  try { return isOpen && localStorage.getItem(REMEMBER) === login.hash } catch { return false }
}
