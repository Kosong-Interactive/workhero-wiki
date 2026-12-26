import { useSyncExternalStore } from 'react'

interface InstallPrompt extends Event { prompt(): Promise<void>; userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }> }

// Chrome and Edge hand over their install prompt once, maybe before the page is drawn: main.tsx loads this file first, and it keeps the prompt.
let prompt: InstallPrompt | null = null
let installed = false
const listeners = new Set<() => void>()
const tell = () => listeners.forEach(listener => listener())

if (typeof window !== 'undefined') {
  installed = window.matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true
  window.addEventListener('beforeinstallprompt', event => { event.preventDefault(); prompt = event as InstallPrompt; tell() })
  window.addEventListener('appinstalled', () => { prompt = null; installed = true; tell() })
}

const subscribe = (listener: () => void) => { listeners.add(listener); return () => { listeners.delete(listener) } }

export const useInstalled = () => useSyncExternalStore(subscribe, () => installed, () => false)

/** Asks the browser to install the game. False when this browser has no prompt to show and the player needs the steps instead. */
export async function install() {
  if (!prompt) return false
  const asked = prompt
  prompt = null // a prompt works once
  await asked.prompt()
  return true
}

export const isPhone = () => /iPhone|iPad|iPod|Android/.test(navigator.userAgent) || isIPadAsMac()

// An iPad says it is a Mac, but a Mac has no touch screen.
const isIPadAsMac = () => /Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1

/** The steps for the browser at hand. Safari keeps the saved game apart from the browser, so its players hear about that before they start. */
export function installSteps(agent: string, iPadAsMac = isIPadAsMac()) {
  if (iPadAsMac || /iPhone|iPad|iPod/.test(agent)) return { text: 'Tap Share, then "Add to Home Screen".', apart: true }
  if (/Firefox\//.test(agent)) return { text: 'Firefox may not be able to save it. Open this page in Chrome or Edge.', apart: false }
  if (/Android/.test(agent)) return { text: 'Open the browser menu, then choose "Add to Home screen".', apart: false }
  if (/Macintosh/.test(agent) && !/Chrom|Edg/.test(agent)) return { text: 'In the menu bar, choose File, then "Add to Dock".', apart: true }
  return { text: 'Open the browser menu and look for "Install Comfinette". If it is already saved, open it from your desktop.', apart: false }
}
