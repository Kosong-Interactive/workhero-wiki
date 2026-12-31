// Makes, gives and blocks demo keys in Firestore. Needs the project's service account file, which never goes into this public repo: README.md, "Demo keys".
import { createSign, randomInt } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { resolve } from 'node:path'

const LETTERS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789' // nothing that looks like something else
const USAGE = `node scripts/demo-keys.mjs generate 50
node scripts/demo-keys.mjs give "Andi" "Budi"
node scripts/demo-keys.mjs list
node scripts/demo-keys.mjs block COMFIXXXXXXXX
node scripts/demo-keys.mjs reset COMFIXXXXXXXX   (frees its two devices)
node scripts/demo-keys.mjs full COMFIXXXXXXXX    (opens the full version)
node scripts/demo-keys.mjs demo COMFIXXXXXXXX    (back to the demo)`

const [command, ...args] = process.argv.slice(2)
if (!['generate', 'give', 'list', 'block', 'reset', 'full', 'demo'].includes(command) || (command !== 'list' && args.length === 0)) {
  console.error(USAGE)
  process.exit(1)
}

const account = JSON.parse(readFileSync(process.env.FIREBASE_ADMIN ?? resolve(homedir(), '.comfinette/firebase-admin.json'), 'utf8'))
const database = `projects/${account.project_id}/databases/(default)/documents`
const token = await signIn()

if (command === 'generate') await generate(Number(args[0]))
if (command === 'give') await give(args)
if (command === 'list') show(await all())
if (command === 'block') await change(args[0], { status: text('blocked') })
if (command === 'reset') await change(args[0], { status: text('given'), devices: { arrayValue: {} } })
if (command === 'full' || command === 'demo') await change(args[0], { edition: text(command) })

async function generate(count) {
  if (!Number.isInteger(count) || count < 1 || count > 500) throw new Error('How many? 1 to 500')
  const keys = new Set()
  while (keys.size < count) keys.add('COMFI' + Array.from({ length: 8 }, () => LETTERS[randomInt(LETTERS.length)]).join(''))
  await commit([...keys].map(key => ({
    update: { name: `${database}/demo-keys/${key}`, fields: { status: text('available'), name: text(''), devices: { arrayValue: {} } } },
    updateTransforms: [{ fieldPath: 'createdAt', setToServerValue: 'REQUEST_TIME' }],
    currentDocument: { exists: false },
  })))
  console.log(`${count} keys made`)
}

async function give(names) {
  const free = (await all()).filter(key => key.status === 'available').slice(0, names.length)
  if (free.length < names.length) throw new Error(`Only ${free.length} keys are left: generate more`)
  await commit(free.map((key, i) => ({
    update: { name: key.path, fields: { status: text('given'), name: text(names[i]) } },
    updateMask: { fieldPaths: ['status', 'name'] },
    updateTransforms: [{ fieldPath: 'givenAt', setToServerValue: 'REQUEST_TIME' }],
    currentDocument: { updateTime: key.updateTime },
  })))
  free.forEach((key, i) => console.log(`${names[i]}: ${key.id}`))
}

async function change(id, fields) {
  await commit([{ update: { name: `${database}/demo-keys/${id}`, fields }, updateMask: { fieldPaths: Object.keys(fields) }, currentDocument: { exists: true } }])
  console.log(`${id}: ${(fields.status ?? fields.edition).stringValue}`)
}

function show(keys) {
  const count = status => keys.filter(key => key.status === status).length
  console.log(`${keys.length} keys: ${count('available')} available, ${count('given')} given, ${count('used')} used, ${count('blocked')} blocked`)
  for (const key of keys.filter(key => key.status !== 'available')) console.log(`${key.id}  ${key.status}  ${key.edition}  ${key.devices}/2 devices  ${key.name}  ${key.usedAt}`)
}

async function all() {
  const keys = []
  let page = ''
  do {
    const answer = await call(`https://firestore.googleapis.com/v1/${database}/demo-keys?pageSize=300&pageToken=${page}`)
    for (const { name, updateTime, fields } of answer.documents ?? []) {
      keys.push({ path: name, id: name.split('/').pop(), updateTime, status: fields.status.stringValue, name: fields.name?.stringValue ?? '', edition: fields.edition?.stringValue ?? 'demo',
        devices: fields.devices?.arrayValue.values?.length ?? 0, usedAt: fields.usedAt?.timestampValue ?? '' })
    }
    page = answer.nextPageToken ?? ''
  } while (page)
  return keys
}

function text(value) { return { stringValue: value } }

function commit(writes) {
  return call(`https://firestore.googleapis.com/v1/${database}:commit`, { method: 'POST', body: JSON.stringify({ writes }) })
}

async function call(url, options = {}) {
  const response = await fetch(url, { ...options, headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' } })
  if (!response.ok) throw new Error(`HTTP ${response.status}: ${(await response.text()).slice(0, 300)}`)
  return response.json()
}

async function signIn() {
  const now = Math.floor(Date.now() / 1000)
  const part = value => Buffer.from(JSON.stringify(value)).toString('base64url')
  const claim = part({ alg: 'RS256', typ: 'JWT' }) + '.' + part({ iss: account.client_email, scope: 'https://www.googleapis.com/auth/datastore', aud: 'https://oauth2.googleapis.com/token', iat: now, exp: now + 600 })
  const assertion = claim + '.' + createSign('RSA-SHA256').update(claim).sign(account.private_key, 'base64url')
  const response = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion }) })
  if (!response.ok) throw new Error(`Google refused the service account: HTTP ${response.status}`)
  return (await response.json()).access_token
}
