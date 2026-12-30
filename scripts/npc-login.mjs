// Sets the shared username and password of /npc-creator. They are typed here and never stored: only a salted hash goes into src/npc-login.json. `npm run npc-login -- close` closes the page.
import { pbkdf2Sync, randomBytes } from 'node:crypto'
import { writeFileSync } from 'node:fs'
import { createInterface } from 'node:readline'
import { fileURLToPath } from 'node:url'

const file = fileURLToPath(new URL('../src/npc-login.json', import.meta.url))
const rounds = 600000
const write = (salt, hash) => writeFileSync(file, JSON.stringify({ salt, rounds, hash }, null, 2) + '\n')

if (process.argv[2] === 'close') {
  write('', '')
  console.log('Closed: /npc-creator lets nobody in after the next deploy.')
  process.exit(0)
}

let hidden = false
const lines = createInterface({ input: process.stdin, output: process.stdout, terminal: process.stdin.isTTY })
const echo = lines._writeToOutput?.bind(lines)
if (echo) lines._writeToOutput = text => { if (!hidden || /[\r\n]/.test(text)) echo(hidden ? '\n' : text) }
const answers = lines[Symbol.asyncIterator]()
async function ask(question, secret = false) {
  process.stdout.write(question)
  hidden = secret
  const { value = '' } = await answers.next()
  hidden = false
  return value
}
const username = (await ask('Username: ')).trim()
const password = await ask('Password (hidden while you type): ', true)
const again = await ask('Password again: ', true)
lines.close()
let problem = ''
if (!username) problem = 'The username is empty.'
else if (password.length < 8) problem = 'Use a password of at least 8 characters.'
else if (password !== again) problem = 'The two passwords are not the same.'
if (problem) {
  console.error(problem + ' Nothing was changed.')
  process.exit(1)
}
const salt = randomBytes(16).toString('hex')
// The same text and settings as src/npc-login.ts.
write(salt, pbkdf2Sync(JSON.stringify([username.toLowerCase(), password]), Buffer.from(salt, 'hex'), rounds, 32, 'sha256').toString('hex'))
console.log('Saved. It works on the site after the next deploy; anybody signed in before has to sign in again.')
