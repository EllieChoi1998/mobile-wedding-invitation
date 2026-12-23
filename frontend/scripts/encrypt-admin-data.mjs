/**
 * DynamoDB 백업을 관리자 비밀번호로 암호화해 src/data/admin-data.enc.json 을 만든다.
 * 사용법: node scripts/encrypt-admin-data.mjs
 * 결과 파일은 사이트에서 누구나 내려받을 수 있으므로 길고 추측하기 어려운 비밀번호를 쓸 것.
 */
import { randomBytes, webcrypto } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ITERATIONS = 600000
const MIN_LENGTH = 12
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const input = resolve(process.argv[2] ?? resolve(root, '../backup/2026-12-23/dynamodb-raw.json'))
const output = resolve(root, 'src/data/admin-data.enc.json')

function askHidden(label) {
  const { stdin, stdout } = process
  if (!stdin.isTTY) throw new Error('터미널에서 직접 실행해 주세요.')
  return new Promise((done, fail) => {
    let value = ''
    stdout.write(label)
    stdin.setRawMode(true)
    stdin.setEncoding('utf8')
    stdin.resume()
    const finish = (fn, arg) => {
      stdin.off('data', onData)
      stdin.setRawMode(false)
      stdin.pause()
      stdout.write('\n')
      fn(arg)
    }
    function onData(chunk) {
      for (const ch of chunk) {
        if (ch === '\r' || ch === '\n') return finish(done, value)
        if (ch === '\u0003') return finish(fail, new Error('취소했습니다.'))
        if (ch === '\b' || ch === '\u007f') {
          if (value) stdout.write('\b \b')
          value = [...value].slice(0, -1).join('')
        } else if (ch >= ' ') {
          value += ch
          stdout.write('*')
        }
      }
    }
    stdin.on('data', onData)
  })
}

function buildData() {
  const items = JSON.parse(readFileSync(input, 'utf8')).Items
  const newest = (a, b) => b.createdAt.localeCompare(a.createdAt)
  const rsvps = items
    .filter((i) => i.SK.S.startsWith('RSVP#'))
    .map((i) => ({
      rsvpId: i.rsvpId.S,
      guestName: i.guestName.S,
      side: i.side.S,
      attending: i.attending.BOOL,
      createdAt: i.createdAt.S,
    }))
    .sort(newest)
  const guestbook = items
    .filter((i) => i.SK.S.startsWith('MSG#'))
    .map((i) => ({
      messageId: i.messageId.S,
      authorName: i.authorName.S,
      message: i.message.S,
      side: i.side?.S ?? null,
      createdAt: i.createdAt.S,
    }))
    .sort(newest)
  return {
    settings: { photoUploadOpen: false, guestbookOpen: false, rsvpOpen: false },
    summary: { photos: { groom: 0, bride: 0 } },
    rsvps,
    guestbook,
    photos: { groom: [], bride: [] },
  }
}

async function main() {
  const data = buildData()
  let password = process.env.ADMIN_ARCHIVE_PASSWORD
  if (!password) {
    password = await askHidden(`새 관리자 비밀번호 (${MIN_LENGTH}자 이상): `)
    if ((await askHidden('한 번 더 입력: ')) !== password) throw new Error('두 비밀번호가 다릅니다.')
  }
  if (password.trim().length < MIN_LENGTH) throw new Error(`비밀번호는 ${MIN_LENGTH}자 이상이어야 합니다.`)

  const { subtle } = webcrypto
  const salt = randomBytes(16)
  const iv = randomBytes(12)
  const baseKey = await subtle.importKey('raw', new TextEncoder().encode(password.normalize('NFC')), 'PBKDF2', false, ['deriveKey'])
  const key = await subtle.deriveKey(
    { name: 'PBKDF2', hash: 'SHA-256', salt, iterations: ITERATIONS },
    baseKey,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt'],
  )
  const encrypted = await subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(JSON.stringify(data)))
  const b64 = (bytes) => Buffer.from(bytes).toString('base64')
  writeFileSync(output, `${JSON.stringify({ iterations: ITERATIONS, salt: b64(salt), iv: b64(iv), data: b64(encrypted) })}\n`)
  console.log(`완료: RSVP ${data.rsvps.length}건, 방명록 ${data.guestbook.length}건을 암호화했습니다.`)
}

main().catch((err) => {
  console.error(err.message)
  process.exit(1)
})
